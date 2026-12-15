namespace FoodExpress.Models;

public class OrderItem
{
    public string MealId { get; set; } = "";

    public string MealName { get; set; } = "";

    public decimal Price { get; set; }

    public int Quantity { get; set; }

    public decimal Subtotal { get; set; }
}