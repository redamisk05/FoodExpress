using Microsoft.AspNetCore.Mvc;
using FirebaseAdmin.Auth;
using FoodExpress.Services;
namespace FoodExpress.Controllers;

public class AdminController : Controller
{
private readonly FirebaseOrderService _orderService;

public AdminController(FirebaseOrderService orderService)
{
    _orderService = orderService;
}
public IActionResult Index()
{
    return View();
}
public IActionResult Meals()
{
    return View();
}
public IActionResult CreateMeal()
{
    return View("MealForm");
}
public IActionResult EditMeal(string id)
{
    return View("MealForm");
}
public IActionResult DeleteMeal(string id)
{
    return View();
}
    [HttpGet("/admin-check")]
public async Task<IActionResult> CheckAdmin()
{
    if (!await IsAdmin())
    {
        return StatusCode(403);
    }

    return Ok();
}
[HttpGet("/admin-statistics")]
public async Task<IActionResult> GetStatistics()
{
    if (!await IsAdmin())
    {
        return StatusCode(403);
    }

    var orders = await _orderService.GetAllOrdersAsync();

    int totalOrders = orders.Count;
    decimal totalRevenue = 0;

    foreach (var order in orders)
    {
        if (order.PaymentStatus == "Paid")
        {
            totalRevenue += order.TotalAmount;
        }
    }
int totalCustomers = 0;

var users = FirebaseAuth.DefaultInstance.ListUsersAsync(null);

await foreach (var user in users)
{
    if (!user.CustomClaims.ContainsKey("admin")
        || user.CustomClaims["admin"] is not true)
    {
        totalCustomers++;
    }
}
   return Ok(new
{
    totalOrders,
    totalRevenue,
    totalCustomers
});
}
    private async Task<bool> IsAdmin()
    {
        string authorization = Request.Headers["Authorization"].ToString();

        if (!authorization.StartsWith("Bearer "))
        {
            return false;
        }

        string token = authorization.Substring(7);

        try
        {
            FirebaseToken user = await FirebaseAuth.DefaultInstance
                .VerifyIdTokenAsync(token);

            return user.Claims.ContainsKey("admin")
                && user.Claims["admin"] is true;
        }
        catch (FirebaseAuthException)
        {
            return false;
        }
    }
}