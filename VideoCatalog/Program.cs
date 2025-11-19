using Microsoft.AspNetCore.Http.Features;
using Microsoft.AspNetCore.Server.Kestrel.Core;
using VideoCatalog.Services;


var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddControllersWithViews();

builder.Services.AddScoped<IVideoUploadService, VideoUploadService>();

//// Configure file upload limits for API endpoints only
//builder.Services.Configure<IISServerOptions>(options =>
//{
//    options.MaxRequestBodySize = 200 * 1024 * 1024; // 200MB for API
//});

//builder.Services.Configure<FormOptions>(options =>
//{
//    options.MultipartBodyLengthLimit = 200 * 1024 * 1024; // 200MB for API
//});

// Configure Kestrel for larger request body size
builder.Services.Configure<KestrelServerOptions>(options =>
{
    options.Limits.MaxRequestBodySize = 200 * 1024 * 1024; // 200MB
});

var app = builder.Build();

// Configure the HTTP request pipeline.
if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Home/Error");
}
app.UseStaticFiles();

app.UseRouting();

// UseAuthorization() removed - no authentication/authorization required

app.MapControllerRoute(
    name: "default",
    pattern: "{controller=Home}/{action=Index}/{id?}");

// Map API routes explicitly
app.MapControllers();

app.Run();
