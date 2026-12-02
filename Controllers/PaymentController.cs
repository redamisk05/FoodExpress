
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Options;
using Stripe;
using FoodExpress.Models;
using FirebaseAdmin.Auth;
using System.Text.Json;

namespace FoodExpress.Controllers;

public class PaymentController : Controller
{
    private readonly StripeSettings _settings;

    public PaymentController(IOptions<StripeSettings> settings)
    {
        _settings = settings.Value;
    }

    [HttpGet("/payment")]
    public IActionResult Index()
    {
        return View(model: _settings.PublishableKey);
    }

    [HttpPost("/create-checkout")]
    public async Task<IActionResult> CreateCheckout(
        [FromBody] CreateCheckoutRequest req)
    {
        // 1. Verify customer authentication

        string authorization = Request.Headers["Authorization"].ToString();

        if (!authorization.StartsWith("Bearer "))
        {
            return Unauthorized(new { error = "Please log in first." });
        }

        string token = authorization.Substring(7);

        FirebaseToken decodedToken;

        try
        {
            decodedToken = await FirebaseAuth.DefaultInstance
                .VerifyIdTokenAsync(token);
        }
        catch (FirebaseAuthException)
        {
            return Unauthorized(new { error = "Invalid authentication." });
        }

        // 2. Validate shopping cart

        if (req == null || req.Items == null || req.Items.Count == 0)
        {
            return BadRequest(new { error = "Your cart is empty." });
        }

        // 3. Validate delivery information

        var delivery = req.DeliveryInformation;

        if (delivery == null ||
            string.IsNullOrWhiteSpace(delivery.FullName) ||
            string.IsNullOrWhiteSpace(delivery.Phone) ||
            string.IsNullOrWhiteSpace(delivery.Address) ||
            string.IsNullOrWhiteSpace(delivery.City) ||
            string.IsNullOrWhiteSpace(delivery.PostalCode))
        {
            return BadRequest(new
            {
                error = "Please complete your delivery information."
            });
        }

        // 4. Retrieve customer email

        var customer = await FirebaseAuth.DefaultInstance
            .GetUserAsync(decodedToken.Uid);

        // 5. Prepare the order

        Order order = new Order
        {
            OrderId = Guid.NewGuid().ToString(),
            UserId = decodedToken.Uid,
            FullName = delivery.FullName.Trim(),
            Email = customer.Email ?? "",
            Phone = delivery.Phone.Trim(),
            Address = delivery.Address.Trim(),
            City = delivery.City.Trim(),
            PostalCode = delivery.PostalCode.Trim(),
            OrderDate = DateTime.UtcNow,
            Status = "Pending",
            PaymentStatus = "Pending"
        };

        long totalAmount = 0;

        using var client = new HttpClient();

        // 6. Retrieve actual meal information

        foreach (var item in req.Items)
        {
            if (item == null ||
                item.Id <= 0 ||
                item.Quantity <= 0 ||
                item.Quantity > 100)
            {
                return BadRequest(new
                {
                    error = "Invalid cart item."
                });
            }

            string url =
                $"https://foodexpress-4abcd-default-rtdb.firebaseio.com/meals/{item.Id}.json";

            var response = await client.GetAsync(url);

            if (!response.IsSuccessStatusCode)
            {
                return StatusCode(503, new
                {
                    error = "Unable to retrieve meal."
                });
            }

            string json = await response.Content.ReadAsStringAsync();

            using var meal = JsonDocument.Parse(json);

            if (meal.RootElement.ValueKind == JsonValueKind.Null)
            {
                return BadRequest(new
                {
                    error = "Meal not found."
                });
            }

            decimal price = meal.RootElement
                .GetProperty("price").GetDecimal();

            string mealName = meal.RootElement
                .GetProperty("name").GetString() ?? "";

            decimal subtotal = price * item.Quantity;

            totalAmount += (long)(price * 100) * item.Quantity;

            // Add meal to the order

            OrderItem orderItem = new OrderItem
            {
                MealId = item.Id,
                MealName = mealName,
                Price = price,
                Quantity = item.Quantity,
                Subtotal = subtotal
            };

            order.Items.Add(orderItem);
        }

        order.TotalAmount = totalAmount / 100m;

        // 7. Create Stripe PaymentIntent

        try
        {
            var intent = await new PaymentIntentService().CreateAsync(
                new PaymentIntentCreateOptions
                {
                    Amount = totalAmount,
                    Currency = "cad",

                    AutomaticPaymentMethods =
                        new PaymentIntentAutomaticPaymentMethodsOptions
                        {
                            Enabled = true
                        },

                    Metadata = new Dictionary<string, string>
                    {
                        { "userId", decodedToken.Uid },
                        { "orderId", order.OrderId }
                    }
                });

            order.PaymentIntentId = intent.Id;

            return Ok(new
            {
                clientSecret = intent.ClientSecret,
                amount = totalAmount,
                orderId = order.OrderId
            });
        }
        catch (StripeException)
        {
            return StatusCode(500, new
            {
                error = "Unable to create payment."
            });
        }
    }
}
