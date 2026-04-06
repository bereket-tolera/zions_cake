namespace PastryBackend.DTOs;

public record CreateContactMessageRequest(
    string Name,
    string Phone,
    string Message
);
