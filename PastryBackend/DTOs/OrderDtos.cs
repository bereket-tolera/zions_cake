namespace PastryBackend.DTOs;

public record OrderItemDto(int MenuItemId, string Name, int Quantity, decimal Price);

public record PlaceOrderRequest(
    string CustomerName,
    string CustomerPhone,
    List<OrderItemDto> Items,
    string DeliveryType,
    string? DeliveryAddress,
    string? Notes,
    int BranchId
);

public record OrderStatusUpdateRequest(string Status);

public record CancelOrderRequest(string Phone);

public record OrderResponseDto(
    int Id,
    string OrderNumber,
    string CustomerName,
    string CustomerPhone,
    string ItemsJson,
    decimal TotalPrice,
    string DeliveryType,
    string? DeliveryAddress,
    string? Notes,
    string Status,
    int BranchId,
    string BranchName,
    DateTime CreatedAt,
    DateTime? UpdatedAt
);
