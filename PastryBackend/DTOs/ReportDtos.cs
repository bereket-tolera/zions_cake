namespace PastryBackend.DTOs;

public record ReportDto(
    int TotalOrders,
    int TotalCakeRequests,
    decimal TotalRevenue,
    int PendingOrders,
    int CompletedOrders,
    int CancelledOrders,
    List<BranchReportDto> ByBranch,
    List<DailyRevenueDto> DailyRevenue,
    List<TopItemDto> TopItems
);

public record BranchReportDto(
    int BranchId,
    string BranchName,
    int Orders,
    int CakeRequests,
    decimal Revenue
);

public record DailyRevenueDto(string Date, decimal Revenue, int Orders);

public record TopItemDto(string Name, int Count, decimal Revenue);
