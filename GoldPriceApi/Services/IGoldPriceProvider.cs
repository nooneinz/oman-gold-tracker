namespace GoldPriceApi.Services;

public interface IGoldPriceProvider
{
    Task<decimal> GetUsdPerOunceAsync(CancellationToken cancellationToken = default);
}
