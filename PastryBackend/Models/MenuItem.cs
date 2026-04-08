using System.ComponentModel.DataAnnotations;

namespace PastryBackend.Models;

public class MenuItem
{
    public int Id { get; set; }

    [Required, MaxLength(100)]
    public string Name { get; set; } = string.Empty;

    [Required]
    public string Category { get; set; } = string.Empty; // Cake | Drink | IceCream

    public string Ingredients { get; set; } = string.Empty;

    [Range(0.01, 100000)]
    public decimal Price { get; set; }

    public string? ImageUrl { get; set; }
    public bool IsAvailable { get; set; } = true;
    public int BranchId { get; set; }
    public Branch? Branch { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
