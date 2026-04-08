namespace PastryBackend.DTOs;

public record CreateCakeRequestDto(
    string CustomerName,
    string CustomerPhone,
    string CakeType,
    string Size,
    string Flavor,
    string? Message,
    string? SpecialInstructions,
    DateTime EventDate,
    int BranchId
);
