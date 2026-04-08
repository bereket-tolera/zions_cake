namespace PastryBackend.DTOs;

public record MenuItemDto(
    int Id,
    string Name,
    string Category,
    string Ingredients,
    decimal Price,
    string? ImageUrl,
    bool IsAvailable,
    int BranchId
);

public record CreateMenuItemRequest(
    string Name,
    string Category,
    string Ingredients,
    decimal Price,
    string? ImageUrl
);

public record UpdateMenuItemRequest(
    string Name,
    string Category,
    string Ingredients,
    decimal Price,
    string? ImageUrl,
    bool IsAvailable
);
