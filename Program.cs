using Stripe;
using FirebaseAdmin;
using Google.Apis.Auth.OAuth2;
using FoodExpress.Models;
using FoodExpress.Services;


var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddControllersWithViews();

builder.Services.AddHttpClient();
builder.Services.AddHttpClient<FirebaseOrderService>();

builder.Services.Configure<StripeSettings>(
    builder.Configuration.GetSection("Stripe"));

// Configure Stripe
StripeConfiguration.ApiKey =
    builder.Configuration["Stripe:SecretKey"];

// Configure Firebase credentials
var firebaseCredential =
    CredentialFactory.FromFile<ServiceAccountCredential>(
        builder.Configuration["Firebase:CredentialPath"]!)
        .ToGoogleCredential();

// Configure Firebase Admin
FirebaseApp.Create(new AppOptions()
{
    Credential = firebaseCredential,

    ProjectId = "foodexpress-4abcd"
});


// Configure Firebase database credentials
builder.Services.AddSingleton<GoogleCredential>(
    firebaseCredential.CreateScoped(
        "https://www.googleapis.com/auth/firebase.database",
        "https://www.googleapis.com/auth/userinfo.email"
    )
);

var app = builder.Build();

// Configure the HTTP request pipeline.
if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Home/Error");
    app.UseHsts();
}

app.UseHttpsRedirection();
app.UseRouting();

app.UseAuthorization();

app.MapStaticAssets();

app.MapControllerRoute(
    name: "default",
    pattern: "{controller=Home}/{action=Index}/{id?}")
    .WithStaticAssets();

app.Run();