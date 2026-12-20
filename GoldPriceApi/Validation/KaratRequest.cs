using FluentValidation;
using Microsoft.AspNetCore.Mvc;

namespace GoldPriceApi.Validation;

/// <summary>Request DTO for the karat filter (query string or route). Validated server-side.</summary>
public sealed class KaratRequest
{
    [FromQuery(Name = "karat")]
    public int? Karat { get; init; }
}

public sealed class KaratRequestValidator : AbstractValidator<KaratRequest>
{
    public static readonly int[] AllowedKarats = [18, 21, 22, 24];

    public KaratRequestValidator() =>
        RuleFor(x => x.Karat)
            .Must(k => k is null || AllowedKarats.Contains(k.Value))
            .WithMessage("Karat must be one of 18, 21, 22, 24.");
}
