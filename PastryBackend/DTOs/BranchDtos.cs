namespace PastryBackend.DTOs;

public record BranchDto(int Id, string Name, string Address, string Phone, bool IsActive, string? OpeningHours);
public record CreateBranchRequest(string Name, string Address, string Phone, string? OpeningHours);
public record UpdateBranchRequest(string Name, string Address, string Phone, bool IsActive, string? OpeningHours);
