using System.Threading.RateLimiting;
using FluentValidation;
using GoldPriceApi.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddProblemDetails(options =>
    options.CustomizeProblemDetails = ctx =>
        ctx.ProblemDetails.Extensions["traceId"] = ctx.HttpContext.TraceIdentifier);
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();
builder.Services.AddMemoryCache();
builder.Services.AddHttpClient("GoldApi", client =>
{
    client.BaseAddress = new Uri("https://api.gold-api.com/");
    client.Timeout = TimeSpan.FromSeconds(10);

    // Optional provider key: never in appsettings/Git. Supply via `dotnet user-secrets set GoldApi:ApiKey ...`
    // in development, or the GoldApi__ApiKey environment variable on the server.
    var apiKey = builder.Configuration["GoldApi:ApiKey"];
    if (!string.IsNullOrWhiteSpace(apiKey))
    {
        client.DefaultRequestHeaders.Add("x-access-token", apiKey);
    }
});
builder.Services.AddValidatorsFromAssemblyContaining<Program>();
builder.Services.AddSingleton<IGoldPriceProvider, GoldApiPriceProvider>();
builder.Services.AddSingleton<GoldPriceService>();

// CORS: trusted origins only (configurable via Cors:AllowedOrigins, e.g. env var Cors__AllowedOrigins__0).
var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>()
    ?? ["http://localhost:4200"];
builder.Services.AddCors(options => options.AddPolicy("AngularDevServer", policy =>
    policy.WithOrigins(allowedOrigins)
        .WithHeaders("Content-Type", "Accept")
        .WithMethods("GET")));

// Rate limiting: 60 requests/minute per client IP; the next one returns 429.
builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    // Named policy used by [EnableRateLimiting("api")]: 30 requests/minute per IP, the 31st gets 429.
    options.AddPolicy("api", ctx => RateLimitPartition.GetFixedWindowLimiter(
        ctx.Connection.RemoteIpAddress?.ToString() ?? "unknown",
        _ => new FixedWindowRateLimiterOptions { PermitLimit = 30, Window = TimeSpan.FromMinutes(1), QueueLimit = 0 }));
    options.GlobalLimiter = PartitionedRateLimiter.Create<HttpContext, string>(ctx =>
        RateLimitPartition.GetFixedWindowLimiter(
            ctx.Connection.RemoteIpAddress?.ToString() ?? "unknown",
            _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = 60,
                Window = TimeSpan.FromMinutes(1),
                QueueLimit = 0
            }));
});

// Invalid input -> 400 with a generic ProblemDetails body.
builder.Services.Configure<ApiBehaviorOptions>(o => o.SuppressModelStateInvalidFilter = false);

var app = builder.Build();

app.UseExceptionHandler();   // generic 500 body with traceId, no stack traces
app.UseStatusCodePages();

if (!app.Environment.IsDevelopment())
{
    app.UseHsts();
}

app.UseHttpsRedirection();

app.Use(async (ctx, next) =>
{
    var headers = ctx.Response.Headers;
    headers["X-Content-Type-Options"] = "nosniff";
    headers["X-Frame-Options"] = "DENY";
    headers["Referrer-Policy"] = "no-referrer";
    if (!app.Environment.IsDevelopment()) // Swagger UI needs inline assets in dev
    {
        headers["Content-Security-Policy"] = "default-src 'none'; frame-ancestors 'none'";
    }
    headers["Cache-Control"] = "no-store";
    await next();

    // Log security-relevant responses (never bodies, headers or tokens).
    if (ctx.Response.StatusCode is 401 or 403 or 429)
    {
        app.Logger.LogWarning("{Status} on {Method} {Path} from {Ip}",
            ctx.Response.StatusCode, ctx.Request.Method, ctx.Request.Path,
            ctx.Connection.RemoteIpAddress);
    }
});

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors("AngularDevServer");
app.UseRateLimiter();
app.MapControllers();

app.Run();

public partial class Program;
