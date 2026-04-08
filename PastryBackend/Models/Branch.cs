namespace PastryBackend.Models;

public class Branch
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Address { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
    public string? OpeningHours { get; set; } // e.g. "Mon-Fri: 8AM-8PM, Sat: 9AM-9PM"
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<User> Staff { get; set; } = new List<User>();
    public ICollection<Order> Orders { get; set; } = new List<Order>();
    public ICollection<CakeRequest> CakeRequests { get; set; } = new List<CakeRequest>();
}
