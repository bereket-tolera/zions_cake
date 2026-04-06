namespace PastryBackend.Models;

public class Order
{
    public int Id { get; set; }
    public string CustomerName { get; set; } = string.Empty;
    public string CustomerPhone { get; set; } = string.Empty;
    public string Items { get; set; } = string.Empty; // JSON string of ordered items
    public string? Notes { get; set; }
    public string Status { get; set; } = "Pending"; // Pending, Confirmed, Ready, Delivered
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
