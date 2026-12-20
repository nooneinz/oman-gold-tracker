using System.Net.Http.Json;
using System.Text.Json.Serialization;

namespace GoldPriceApi.Services;

public sealed class GoldApiPriceProvider(IHttpClientFactory httpClientFactory) : IGoldPriceProvider
{
    public async Task<decimal> GetUsdPerOunceAsync(CancellationToken cancellationToken = default)
    {
        using var response = await httpClientFactory
            .CreateClient("GoldApi")
            .GetAsync("price/XAU", cancellationToken);

        response.EnsureSuccessStatusCode();

        var result = await response.Content.ReadFromJsonAsync<GoldApiResponse>(
            cancellationToken: cancellationToken);

        if (result is null || result.Price <= 0)
        {
            throw new InvalidOperationException("The gold price provider returned an invalid price.");
        }

        return result.Price;
    }

    private sealed class GoldApiResponse
    {
        [JsonPropertyName("price")]
        public decimal Price { get; init; }
    }
}
