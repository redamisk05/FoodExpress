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

    public IActionResult Customers()
    {
        return View();
    }
    public IActionResult Orders()
    {
        return View();
    }
    public IActionResult OrderDetails(string id)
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
    [HttpGet("/admin-customers")]
    public async Task<IActionResult> GetCustomers()
    {
        if (!await IsAdmin())
        {
            return StatusCode(403);
        }

        var customers = new List<object>();

        var users = FirebaseAuth.DefaultInstance.ListUsersAsync(null);

        await foreach (var user in users)
        {
            if (!user.CustomClaims.ContainsKey("admin")
                || user.CustomClaims["admin"] is not true)
            {
                customers.Add(new
                {
                    name = user.DisplayName,
                    email = user.Email,
                    status = user.Disabled ? "Disabled" : "Active"
                });
            }
        }

        return Ok(customers);
    }
    [HttpGet("/admin-orders")]
    public async Task<IActionResult> GetOrders()
    {
        if (!await IsAdmin())
        {
            return StatusCode(403);
        }

        var orders = await _orderService.GetAllOrdersAsync();

        return Ok(orders);
    }
    [HttpGet("/admin-order-details/{id}")]
    public async Task<IActionResult> GetOrderDetails(string id)
    {
        if (!await IsAdmin())
        {
            return StatusCode(403);
        }

        if (!Guid.TryParse(id, out _))
        {
            return BadRequest();
        }

        var order = await _orderService.GetOrderAsync(id);

        if (order == null)
        {
            return NotFound();
        }

        return Ok(order);
    }
    [HttpPost("/admin-order-status/{id}")]
    public async Task<IActionResult> UpdateOrderStatus(string id, [FromBody] string status)
    {
        if (!await IsAdmin())
        {
            return StatusCode(403);
        }

        if (!Guid.TryParse(id, out _))
        {
            return BadRequest();
        }

        var order = await _orderService.GetOrderAsync(id);

        if (order == null)
        {
            return NotFound();
        }

        if (order.PaymentStatus != "Paid")
        {
            return BadRequest();
        }

        if ((order.Status == "Confirmed" && status == "Preparing")
            || (order.Status == "Preparing" && status == "Delivered"))
        {
            await _orderService.UpdateOrderStatusAsync(id, status);

            return Ok();
        }

        return BadRequest();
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