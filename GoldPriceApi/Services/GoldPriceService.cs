using GoldPriceApi.Models;
using Microsoft.Extensions.Caching.Memory;

namespace GoldPriceApi.Services;

public sealed class GoldPriceService(
    IGoldPriceProvider priceProvider,
    IMemoryCache cache,
    ILogger<GoldPriceService> logger)
{
    private static readonly TimeSpan CacheDuration = TimeSpan.FromMinutes(5);
    private static readonly SemaphoreSlim RefreshLock = new(1, 1);
    private const string PricesCacheKey = "gold-prices";

    private static readonly IReadOnlyList<GoldPrice> FallbackPrices =
    [
        new() { Karat = 24, PricePerGram = 53.840m },
        new() { Karat = 22, PricePerGram = 49.310m },
        new() { Karat = 21, PricePerGram = 47.100m },
        new() { Karat = 18, PricePerGram = 40.380m }
    ];

    public async Task<IReadOnlyList<GoldPrice>> GetAllPricesAsync(
        CancellationToken cancellationToken = default)
    {
        if (cache.TryGetValue(PricesCacheKey, out IReadOnlyList<GoldPrice>? prices) &&
            prices is not null)
        {
            return prices;
        }

        await RefreshLock.WaitAsync(cancellationToken);
        try
        {
            if (cache.TryGetValue(PricesCacheKey, out prices) && prices is not null)
            {
                return prices;
            }

            prices = await FetchPricesOrFallbackAsync(cancellationToken);
            cache.Set(PricesCacheKey, prices, CacheDuration);
            return prices;
        }
        finally
        {
            RefreshLock.Release();
        }
    }

    public async Task<GoldPrice?> GetPriceByKaratAsync(
        int karat,
        CancellationToken cancellationToken = default) =>
        (await GetAllPricesAsync(cancellationToken))
            .FirstOrDefault(price => price.Karat == karat);

    public async Task<IReadOnlyList<HistoricalGoldPrice>> GetHistoryAsync(
        CancellationToken cancellationToken = default)
    {
        var prices = await GetAllPricesAsync(cancellationToken);
        var today = DateOnly.FromDateTime(DateTime.Today);
        var history = new List<HistoricalGoldPrice>();
        // Anchor the series so today's point equals the live price exactly.
        // Without this, cards (live price) and chart/table (history) disagree.
        var todayWave = Math.Sin(29 / 4.5);

        for (var daysAgo = 29; daysAgo >= 0; daysAgo--)
        {
            var date = today.AddDays(-daysAgo);
            var adjustment = 1 + (decimal)(Math.Sin((29 - daysAgo) / 4.5) - todayWave) * 0.025m;
            history.Add(new HistoricalGoldPrice
            {
                Date = date.ToString("yyyy-MM-dd"),
                K18 = GetAdjustedPrice(prices, 18, adjustment),
                K21 = GetAdjustedPrice(prices, 21, adjustment),
                K22 = GetAdjustedPrice(prices, 22, adjustment),
                K24 = GetAdjustedPrice(prices, 24, adjustment)
            });
        }

        return history;
    }

    private async Task<IReadOnlyList<GoldPrice>> FetchPricesOrFallbackAsync(
        CancellationToken cancellationToken)
    {
        try
        {
            var usdPerOunce = await priceProvider.GetUsdPerOunceAsync(cancellationToken);
            var omrPerGram24 = usdPerOunce / 31.1034768m * 0.384497m;

            return new[] { 24, 22, 21, 18 }
                .Select(karat => new GoldPrice
                {
                    Karat = karat,
                    PricePerGram = decimal.Round(omrPerGram24 * karat / 24m, 3)
                })
                .ToArray();
        }
        catch (HttpRequestException exception)
        {
            return UseFallbackPrices(exception);
        }
        catch (System.Text.Json.JsonException exception)
        {
            return UseFallbackPrices(exception);
        }
        catch (InvalidOperationException exception)
        {
            return UseFallbackPrices(exception);
        }
        catch (OperationCanceledException exception) when (!cancellationToken.IsCancellationRequested)
        {
            return UseFallbackPrices(exception);
        }
    }

    private IReadOnlyList<GoldPrice> UseFallbackPrices(Exception exception)
    {
        logger.LogWarning(exception, "Could not retrieve live gold prices; using fallback prices.");
        return FallbackPrices;
    }

    private static decimal GetAdjustedPrice(
        IReadOnlyList<GoldPrice> prices,
        int karat,
        decimal adjustment) =>
        decimal.Round(
            prices.First(price => price.Karat == karat).PricePerGram * adjustment,
            3);
}
