using Microsoft.AspNetCore.Mvc;
using FoodExpress.Services;
using FirebaseAdmin.Auth;

namespace FoodExpress.Controllers;

public class OrdersController : Controller
{
    private readonly FirebaseOrderService _orderService;

    public OrdersController(FirebaseOrderService orderService)
    {
        _orderService = orderService;
    }

    public IActionResult Index()
    {
        return View();
    }

    public IActionResult Details(string id)
    {
        return View();
    }

    [HttpGet("/my-orders")]
    public async Task<IActionResult> GetOrders()
    {
        string authorization = Request.Headers["Authorization"].ToString();

        if (!authorization.StartsWith("Bearer "))
        {
            return Unauthorized();
        }

        string token = authorization.Substring(7);

        FirebaseToken customer;

        try
        {
            customer = await FirebaseAuth.DefaultInstance
                .VerifyIdTokenAsync(token);
        }
        catch (FirebaseAuthException)
        {
            return Unauthorized();
        }

        var orders = await _orderService.GetOrdersAsync(customer.Uid);

        return Ok(orders);
    }
    [HttpGet("/order-details/{id}")]
    public async Task<IActionResult> GetOrderDetails(string id)
    {
        string authorization = Request.Headers["Authorization"].ToString();

        if (!authorization.StartsWith("Bearer "))
        {
            return Unauthorized();
        }

        string token = authorization.Substring(7);

        FirebaseToken customer;

        try
        {
            customer = await FirebaseAuth.DefaultInstance
                .VerifyIdTokenAsync(token);
        }
        catch (FirebaseAuthException)
        {
            return Unauthorized();
        }

        if (!Guid.TryParse(id, out _))
        {
            return BadRequest();
        }

        var order = await _orderService.GetOrderAsync(id);

        if (order == null || order.UserId != customer.Uid)
        {
            return NotFound();
        }

        return Ok(order);
    }
}