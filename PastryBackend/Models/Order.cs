using System.ComponentModel.DataAnnotations;

namespace PastryBackend.Models;

public class Order
{
    public int Id { get; set; }
    public string OrderNumber { get; set; } = string.Empty; // ZP-0001

    [Required, MaxLength(100)]
    public string CustomerName { get; set; } = string.Empty;

    [Required, MaxLength(20)]
    public string CustomerPhone { get; set; } = string.Empty;
    public string ItemsJson { get; set; } = "[]"; // JSON array of {menuItemId, name, qty, price}
    public decimal TotalPrice { get; set; }

    [Required]
    public string DeliveryType { get; set; } = "Pickup"; // Pickup | Delivery
    public string? DeliveryAddress { get; set; }
    public string? Notes { get; set; }
    public string Status { get; set; } = "Pending";
    // Pending -> Confirmed -> Preparing -> Ready -> OutForDelivery -> Delivered -> Cancelled

    [Range(1, int.MaxValue)]
    public int BranchId { get; set; }
    public Branch? Branch { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAt { get; set; }
}
