using System.Text.Json.Serialization;

namespace FoodExpress.Models;

public class StripeSettings
{
    public string PublishableKey { get; set; } = "";
    public string SecretKey { get; set; } = "";
}

public class CreateCheckoutRequest
{
    [JsonPropertyName("checkoutId")]
    public string CheckoutId { get; set; } = "";
    [JsonPropertyName("items")]
    public List<CartItem> Items { get; set; } = new();

    [JsonPropertyName("deliveryInformation")]
    public DeliveryInformation DeliveryInformation { get; set; } = new();
}

public class CartItem
{
    [JsonPropertyName("id")]
    public string Id { get; set; } = "";

    [JsonPropertyName("quantity")]
    public int Quantity { get; set; }
}

public class DeliveryInformation
{
    public string FullName { get; set; } = "";

    public string Phone { get; set; } = "";

    public string Address { get; set; } = "";

    public string City { get; set; } = "";

    public string PostalCode { get; set; } = "";
}