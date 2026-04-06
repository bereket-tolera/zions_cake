namespace PastryBackend.DTOs;

public record LoginRequest(string Username, string Password);
public record LoginResponse(string Token, string Username, string Role);
public record UpdateProfileRequest(string Username);
public record ChangePasswordRequest(string CurrentPassword, string NewPassword);
