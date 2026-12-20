using GoldPriceApi.Models;
using FluentValidation;
using GoldPriceApi.Services;
using GoldPriceApi.Validation;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.AspNetCore.Mvc;

namespace GoldPriceApi.Controllers;

[ApiController]
[Route("api/goldprices")]
[EnableRateLimiting("api")]
public sealed class GoldPricesController(
    GoldPriceService goldPriceService,
    IValidator<KaratRequest> validator) : ControllerBase
{

    /// <summary>Returns every available karat, or only one when <c>?karat=</c> is supplied.</summary>
    [HttpGet]
    [ProducesResponseType<IReadOnlyList<GoldPrice>>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<IReadOnlyList<GoldPrice>>> GetAll(
        [FromQuery] KaratRequest request,
        CancellationToken cancellationToken = default)
    {
        var invalid = await ValidateAsync(request, cancellationToken);
        if (invalid is not null) return invalid;
        var karat = request.Karat;

        if (karat is null)
        {
            return Ok(await goldPriceService.GetAllPricesAsync(cancellationToken));
        }

        var price = await goldPriceService.GetPriceByKaratAsync(karat.Value, cancellationToken);
        return price is null ? NotFound() : Ok(new[] { price });
    }

    [HttpGet("history")]
    [ProducesResponseType<IReadOnlyList<HistoricalGoldPrice>>(StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<HistoricalGoldPrice>>> GetHistory(
        CancellationToken cancellationToken = default) =>
        Ok(await goldPriceService.GetHistoryAsync(cancellationToken));

    [HttpGet("{karat:int}")]
    [ProducesResponseType<GoldPrice>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<GoldPrice>> GetByKarat(
        int karat,
        CancellationToken cancellationToken = default)
    {
        var invalid = await ValidateAsync(new KaratRequest { Karat = karat }, cancellationToken);
        if (invalid is not null) return invalid;

        var price = await goldPriceService.GetPriceByKaratAsync(karat, cancellationToken);
        return price is null ? NotFound() : Ok(price);
    }

    private async Task<ObjectResult?> ValidateAsync(KaratRequest request, CancellationToken ct)
    {
        var result = await validator.ValidateAsync(request, ct);
        return result.IsValid
            ? null
            : Problem(string.Join(" ", result.Errors.Select(e => e.ErrorMessage)),
                statusCode: StatusCodes.Status400BadRequest);
    }
}
