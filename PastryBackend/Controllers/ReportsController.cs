using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using System.Text.Json;
using PastryBackend.Data;
using PastryBackend.DTOs;

namespace PastryBackend.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ReportsController : ControllerBase
{
    private readonly AppDbContext _db;
    public ReportsController(AppDbContext db) => _db = db;

    [HttpGet]
    public async Task<IActionResult> GetReport(
        [FromQuery] DateTime? from,
        [FromQuery] DateTime? to,
        [FromQuery] int? branchId)
    {
        var role = User.FindFirst(ClaimTypes.Role)?.Value;
        var userBranchId = User.FindFirst("BranchId")?.Value;

        var fromDate = from ?? DateTime.UtcNow.AddDays(-30);
        var toDate = (to ?? DateTime.UtcNow).AddDays(1);

        var ordersQ = _db.Orders.Include(o => o.Branch)
            .Where(o => o.CreatedAt >= fromDate && o.CreatedAt < toDate);
        var cakesQ = _db.CakeRequests.Include(c => c.Branch)
            .Where(c => c.CreatedAt >= fromDate && c.CreatedAt < toDate);

        if (role == "BranchManager" && userBranchId != null)
        {
            var bid = int.Parse(userBranchId);
            ordersQ = ordersQ.Where(o => o.BranchId == bid);
            cakesQ  = cakesQ.Where(c => c.BranchId == bid);
        }
        else if (branchId.HasValue)
        {
            ordersQ = ordersQ.Where(o => o.BranchId == branchId);
            cakesQ  = cakesQ.Where(c => c.BranchId == branchId);
        }

        var orders = await ordersQ.ToListAsync();
        var cakes  = await cakesQ.ToListAsync();

        var totalRevenue = orders.Where(o => o.Status != "Cancelled").Sum(o => o.TotalPrice);

        // Daily revenue (last 30 days)
        var daily = orders
            .Where(o => o.Status != "Cancelled")
            .GroupBy(o => o.CreatedAt.Date)
            .Select(g => new DailyRevenueDto(
                g.Key.ToString("yyyy-MM-dd"),
                g.Sum(o => o.TotalPrice),
                g.Count()))
            .OrderBy(d => d.Date)
            .ToList();

        // By branch
        var branches = await _db.Branches.ToListAsync();
        var byBranch = branches.Select(b => new BranchReportDto(
            b.Id, b.Name,
            orders.Count(o => o.BranchId == b.Id),
            cakes.Count(c => c.BranchId == b.Id),
            orders.Where(o => o.BranchId == b.Id && o.Status != "Cancelled").Sum(o => o.TotalPrice)
        )).ToList();

        // Top items
        var allItems = orders
            .Where(o => o.Status != "Cancelled")
            .SelectMany(o =>
            {
                try { return JsonSerializer.Deserialize<List<OrderItemDto>>(o.ItemsJson) ?? new(); }
                catch { return new List<OrderItemDto>(); }
            })
            .GroupBy(i => i.Name)
            .Select(g => new TopItemDto(g.Key, g.Sum(i => i.Quantity), g.Sum(i => i.Price * i.Quantity)))
            .OrderByDescending(i => i.Count)
            .Take(10)
            .ToList();

        return Ok(new ReportDto(
            orders.Count,
            cakes.Count,
            totalRevenue,
            orders.Count(o => o.Status == "Pending"),
            orders.Count(o => o.Status == "Delivered"),
            orders.Count(o => o.Status == "Cancelled"),
            byBranch,
            daily,
            allItems
        ));
    }
}
