namespace PastryBackend.DTOs;

public record CreateOrderRequest(
    string CustomerName,
    string CustomerPhone,
    string Items,
    string? Notes
);

public record UpdateOrderStatusRequest(string Status);
