using Sample.QuietHours;
using Sample.QuietHours.Services;
using Squidex.ClientLibrary.ServiceExtensions;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddSquidexClient();
builder.Services.Configure<SquidexServiceOptions>(builder.Configuration.GetSection("Squidex"));
builder.Services.Configure<WebsiteOptions>(builder.Configuration.GetSection("Website"));

builder.Services.AddHttpContextAccessor();
builder.Services.AddScoped<BookingService>();
builder.Services.AddScoped<ContentService>();
builder.Services.AddScoped<DestinationService>();
builder.Services.AddScoped<GraphQlService>();
builder.Services.AddScoped<HotelService>();
builder.Services.AddScoped<ReviewService>();
builder.Services.AddScoped<RichText>();
builder.Services.AddScoped<Website>();
builder.Services.AddSingleton<ChangesService>();
builder.Services.AddSingleton<Preview>();
builder.Services.AddControllersWithViews();

// Load changes at least once per minute, or earlier when Squidex calls /api/revalidate.
builder.Services.AddOutputCache(options =>
{
    options.AddPolicy("Website", policy => policy.AddPolicy<PreviewPolicy>().Expire(TimeSpan.FromSeconds(60)));
});

var app = builder.Build();

app.UseStaticFiles();
app.UseMiddleware<LocaleMiddleware>();
app.UseStatusCodePagesWithReExecute("/not-found");
app.UseRouting();
app.UseOutputCache();
app.MapWebsite();
app.MapControllers();

app.Run();
