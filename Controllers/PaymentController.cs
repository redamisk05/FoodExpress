using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Options;
using Stripe;
using FoodExpress.Models;
using FirebaseAdmin.Auth;
using System.Text.Json;
using FoodExpress.Services;
using System.Security.Cryptography;
using System.Text;
using System.Text.RegularExpressions;

namespace FoodExpress.Controllers;

public class PaymentController : Controller
{
    private readonly StripeSettings _settings;

    private readonly FirebaseOrderService _orderService;

    public PaymentController(
        IOptions<StripeSettings> settings,
        FirebaseOrderService orderService)
    {
        _settings = settings.Value;
        _orderService = orderService;
    }
    private async Task<FirebaseToken?> GetCustomerAsync()
    {
        string authorization = Request.Headers["Authorization"].ToString();

        if (!authorization.StartsWith("Bearer "))
        {
            return null;
        }

        string token = authorization.Substring(7);

        try
        {
            return await FirebaseAuth.DefaultInstance
                .VerifyIdTokenAsync(token);
        }
        catch (FirebaseAuthException)
        {
            return null;
        }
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

        var decodedToken = await GetCustomerAsync();

        if (decodedToken == null)
        {
            return Unauthorized(new { error = "Please log in first." });
        }

        // 2. Validate shopping cart

        if (req == null)
        {
            return BadRequest(new { error = "Invalid request." });
        }
        if (!Guid.TryParse(req.CheckoutId, out Guid checkoutGuid))
        {
            return BadRequest(new { error = "Invalid checkout ID." });
        }
        string uniqueKey = decodedToken.Uid + ":" + checkoutGuid.ToString("D");

        byte[] hash = SHA256.HashData(
            Encoding.UTF8.GetBytes(uniqueKey));

        string orderId = new Guid(hash.Take(16).ToArray()).ToString();



        var existingOrder = await _orderService.GetOrderAsync(orderId);

        if (existingOrder != null)
        {
            if (existingOrder.UserId != decodedToken.Uid)
            {
                return Unauthorized();
            }

            if (existingOrder.PaymentStatus == "Paid")
            {
                return Ok(new
                {
                    paymentReceived = true,
                    amount = (long)(existingOrder.TotalAmount * 100),
                    orderId = existingOrder.OrderId
                });
            }
            if (!string.IsNullOrEmpty(existingOrder.PaymentIntentId))
            {
                var paymentService = new PaymentIntentService();

                var existingIntent = await paymentService.GetAsync(
                    existingOrder.PaymentIntentId);

                if (existingIntent.Status == "succeeded")
                {
                    return Ok(new
                    {
                        paymentReceived = true,
                        amount = (long)(existingOrder.TotalAmount * 100),
                        orderId = existingOrder.OrderId
                    });
                }
                if (existingIntent.Status == "requires_payment_method"
                    || existingIntent.Status == "requires_confirmation"
                    || existingIntent.Status == "requires_action")
                {
                    return Ok(new
                    {
                        clientSecret = existingIntent.ClientSecret,
                        amount = existingIntent.Amount,
                        orderId = existingOrder.OrderId
                    });
                }

                return Conflict(new
                {
                    error = "This payment cannot currently be resumed."
                });
            }
        }
        if (req.Items == null || req.Items.Count == 0)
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
            OrderId = orderId,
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
    string.IsNullOrWhiteSpace(item.Id) ||
    !Regex.IsMatch(item.Id, @"\A[a-zA-Z0-9_-]+\z") ||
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
            var requestOptions = new RequestOptions
            {
                IdempotencyKey = "foodexpress-" + order.OrderId
            };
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
                }, requestOptions);

            order.PaymentIntentId = intent.Id;

            bool created = await _orderService.CreateOrderAsync(order);

            if (!created)
            {
                return Conflict(new
                {
                    error = "Order already exists. Please refresh the page."
                });
            }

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
    [HttpPost("/verify-payment")]
    public async Task<IActionResult> VerifyPayment(
    [FromBody] VerifyPaymentRequest req)
    {
        var decodedToken = await GetCustomerAsync();

        if (decodedToken == null)
        {
            return Unauthorized(new { error = "Please log in first." });
        }

        if (req == null || !Guid.TryParse(req.OrderId, out _))
        {
            return BadRequest(new { error = "Invalid order ID." });
        }

        var order = await _orderService.GetOrderAsync(req.OrderId);

        if (order == null || order.UserId != decodedToken.Uid)
        {
            return NotFound(new { error = "Order not found." });
        }

        var service = new PaymentIntentService();

        var intent = await service.GetAsync(order.PaymentIntentId);

        if (intent.Status != "succeeded")
        {
            return BadRequest(new { error = "Payment not completed." });
        }

        if (intent.AmountReceived != (long)(order.TotalAmount * 100)
            || intent.Currency != "cad")
        {
            return BadRequest(new { error = "Invalid payment amount." });
        }

        if (!intent.Metadata.TryGetValue("orderId", out var stripeOrderId)
            || stripeOrderId != order.OrderId
            || !intent.Metadata.TryGetValue("userId", out var stripeUserId)
            || stripeUserId != decodedToken.Uid)
        {
            return BadRequest(new { error = "Invalid payment information." });
        }

        if (order.PaymentStatus != "Paid")
        {
            await _orderService.ConfirmOrderAsync(order.OrderId);
        }

        return Ok(new
        {
            success = true,
            orderId = order.OrderId
        });
    }
    [HttpGet("/resume-payment/{id}")]
public async Task<IActionResult> ResumePayment(string id)
{
    var customer = await GetCustomerAsync();

    if (customer == null)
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

    if (order.PaymentStatus == "Paid")
    {
        return Ok(new
        {
            paymentReceived = true,
            orderId = order.OrderId,
            amount = (long)(order.TotalAmount * 100)
        });
    }

    if (string.IsNullOrEmpty(order.PaymentIntentId))
    {
        return BadRequest(new
        {
            error = "No payment found for this order."
        });
    }

    var service = new PaymentIntentService();

    var intent = await service.GetAsync(order.PaymentIntentId);

    if (intent.Amount != (long)(order.TotalAmount * 100) ||
        intent.Currency != "cad")
    {
        return BadRequest(new { error = "Invalid payment amount." });
    }

    if (!intent.Metadata.TryGetValue("orderId", out var stripeOrderId) ||
        stripeOrderId != order.OrderId ||
        !intent.Metadata.TryGetValue("userId", out var stripeUserId) ||
        stripeUserId != customer.Uid)
    {
        return BadRequest(new { error = "Invalid payment information." });
    }

    if (intent.Status == "succeeded")
    {
        return Ok(new
        {
            paymentReceived = true,
            orderId = order.OrderId,
            amount = intent.Amount
        });
    }

    if (intent.Status == "requires_payment_method" ||
        intent.Status == "requires_confirmation" ||
        intent.Status == "requires_action")
    {
        return Ok(new
        {
            clientSecret = intent.ClientSecret,
            amount = intent.Amount,
            orderId = order.OrderId
        });
    }

    return BadRequest(new
    {
        error = "This payment cannot be resumed."
    });
}
}
