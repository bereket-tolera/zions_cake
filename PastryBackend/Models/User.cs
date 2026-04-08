namespace PastryBackend.Models;

public class User
{
    public int Id { get; set; }
    public string Username { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public string Role { get; set; } = "BranchManager"; // SuperAdmin | BranchManager
    public int? BranchId { get; set; }
    public Branch? Branch { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
