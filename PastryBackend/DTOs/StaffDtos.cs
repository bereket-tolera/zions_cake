namespace PastryBackend.DTOs;

public record CreateStaffRequest(string Username, string Password, string Role, int? BranchId);
public record StaffDto(int Id, string Username, string Role, int? BranchId, string? BranchName, DateTime CreatedAt);
