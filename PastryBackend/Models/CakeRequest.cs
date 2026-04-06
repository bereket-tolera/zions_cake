namespace PastryBackend.Models;

public class CakeRequest
{
    public int Id { get; set; }
    public string CustomerName { get; set; } = string.Empty;
    public string CustomerPhone { get; set; } = string.Empty;
    public string CakeType { get; set; } = string.Empty;
    public string Size { get; set; } = string.Empty;
    public string Flavor { get; set; } = string.Empty;
    public string? Message { get; set; }
    public string? SpecialInstructions { get; set; }
    public DateTime EventDate { get; set; }
    public string Status { get; set; } = "Pending";
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
