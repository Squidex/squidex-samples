using Sample.Profile;
using Squidex.ClientLibrary.ServiceExtensions;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddSquidexClient();
builder.Services.Configure<SquidexServiceOptions>(builder.Configuration.GetSection("Squidex"));
builder.Services.AddSingleton<ProfileService>();
builder.Services.AddControllersWithViews();

var app = builder.Build();

app.UseStaticFiles();
app.MapDefaultControllerRoute();

app.Run();
