using System.ComponentModel.DataAnnotations;

namespace PastryBackend.Models;

public class CakeRequest
{
    public int Id { get; set; }
    public string OrderNumber { get; set; } = string.Empty; // ZPC-0001

    [Required, MaxLength(100)]
    public string CustomerName { get; set; } = string.Empty;

    [Required, MaxLength(20)]
    public string CustomerPhone { get; set; } = string.Empty;

    [Required, MaxLength(50)]
    public string CakeType { get; set; } = string.Empty;

    [Required, MaxLength(30)]
    public string Size { get; set; } = string.Empty;

    [Required, MaxLength(100)]
    public string Flavor { get; set; } = string.Empty;

    public string? Message { get; set; }
    public string? SpecialInstructions { get; set; }
    public DateTime EventDate { get; set; }
    public string Status { get; set; } = "Pending";
    // Pending -> Confirmed -> Baking -> Ready -> Delivered -> Cancelled
    public int BranchId { get; set; }
    public Branch? Branch { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAt { get; set; }
}
