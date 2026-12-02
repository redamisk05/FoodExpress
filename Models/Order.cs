namespace FoodExpress.Models;

public class Order
{
    public string OrderId { get; set; } = "";

    public string UserId { get; set; } = "";

    public string FullName { get; set; } = "";

    public string Email { get; set; } = "";

    public string Phone { get; set; } = "";

    public string Address { get; set; } = "";

    public string City { get; set; } = "";

    public string PostalCode { get; set; } = "";

    public decimal TotalAmount { get; set; }

    public DateTime OrderDate { get; set; } = DateTime.UtcNow;

    public string Status { get; set; } = "Pending";

    public string PaymentStatus { get; set; } = "Pending";

    public string PaymentIntentId { get; set; } = "";

    public List<OrderItem> Items { get; set; } = new List<OrderItem>();
}