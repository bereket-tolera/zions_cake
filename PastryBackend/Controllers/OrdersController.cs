using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using System.Text.Json;
using PastryBackend.Data;
using PastryBackend.DTOs;
using PastryBackend.Hubs;
using PastryBackend.Models;

namespace PastryBackend.Controllers;

[ApiController]
[Route("api/[controller]")]
public class OrdersController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly IHubContext<OrderHub> _hub;

    public OrdersController(AppDbContext db, IHubContext<OrderHub> hub)
    {
        _db = db; _hub = hub;
    }

    // Public — place order, no login needed
    [EnableRateLimiting("public")]
    [HttpPost]
    public async Task<IActionResult> PlaceOrder([FromBody] PlaceOrderRequest req)
    {
        if (!ModelState.IsValid)
            return BadRequest(ModelState);
        if (!req.Items.Any())
            return BadRequest(new { message = "Order must have at least one item" });

        var branch = await _db.Branches.FindAsync(req.BranchId);
        if (branch == null || !branch.IsActive)
            return BadRequest(new { message = "Invalid branch" });

        // Generate order number
        var count = await _db.Orders.CountAsync() + 1;
        var orderNumber = $"ZP-{count:D4}";

        var total = req.Items.Sum(i => i.Price * i.Quantity);
        var itemsJson = JsonSerializer.Serialize(req.Items);

        var order = new Order
        {
            OrderNumber = orderNumber,
            CustomerName = req.CustomerName,
            CustomerPhone = req.CustomerPhone,
            ItemsJson = itemsJson,
            TotalPrice = total,
            DeliveryType = req.DeliveryType,
            DeliveryAddress = req.DeliveryAddress,
            Notes = req.Notes,
            BranchId = req.BranchId
        };

        _db.Orders.Add(order);
        await _db.SaveChangesAsync();

        // Notify branch in real-time
        await _hub.Clients.Group($"branch-{req.BranchId}")
            .SendAsync("NewOrder", new { order.OrderNumber, order.CustomerName, order.TotalPrice });

        return Ok(new { orderNumber, message = "Order placed successfully" });
    }

    // Public — track order by order number
    [HttpGet("track/{orderNumber}")]
    public async Task<IActionResult> Track(string orderNumber)
    {
        var order = await _db.Orders
            .Include(o => o.Branch)
            .FirstOrDefaultAsync(o => o.OrderNumber == orderNumber);

        if (order == null)
        {
            // Check cake requests too
            var cake = await _db.CakeRequests
                .Include(c => c.Branch)
                .FirstOrDefaultAsync(c => c.OrderNumber == orderNumber);
            if (cake == null) return NotFound(new { message = "Order not found" });

            return Ok(new
            {
                orderNumber = cake.OrderNumber,
                type = "CakeRequest",
                customerName = cake.CustomerName,
                status = cake.Status,
                branchName = cake.Branch?.Name,
                createdAt = cake.CreatedAt,
                updatedAt = cake.UpdatedAt,
                details = new { cake.CakeType, cake.Size, cake.Flavor, cake.EventDate }
            });
        }

        return Ok(new
        {
            orderNumber = order.OrderNumber,
            type = "Order",
            customerName = order.CustomerName,
            status = order.Status,
            totalPrice = order.TotalPrice,
            deliveryType = order.DeliveryType,
            branchName = order.Branch?.Name,
            createdAt = order.CreatedAt,
            updatedAt = order.UpdatedAt,
            items = JsonSerializer.Deserialize<object>(order.ItemsJson)
        });
    }

    // Admin — get orders (SuperAdmin sees all, BranchManager sees own branch)
    [Authorize]
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] string? status, [FromQuery] int? branchId)
    {
        var role = User.FindFirst(ClaimTypes.Role)?.Value;
        var userBranchId = User.FindFirst("BranchId")?.Value;

        var query = _db.Orders.Include(o => o.Branch).AsQueryable();

        if (role == "BranchManager" && userBranchId != null)
            query = query.Where(o => o.BranchId == int.Parse(userBranchId));
        else if (branchId.HasValue)
            query = query.Where(o => o.BranchId == branchId);

        if (!string.IsNullOrEmpty(status))
            query = query.Where(o => o.Status == status);

        var orders = await query.OrderByDescending(o => o.CreatedAt)
            .Select(o => new OrderResponseDto(
                o.Id, o.OrderNumber, o.CustomerName, o.CustomerPhone,
                o.ItemsJson, o.TotalPrice, o.DeliveryType, o.DeliveryAddress,
                o.Notes, o.Status, o.BranchId, o.Branch != null ? o.Branch.Name : "Unknown", o.CreatedAt, o.UpdatedAt))
            .ToListAsync();

        return Ok(orders);
    }

    [Authorize]
    [HttpPatch("{id}/status")]
    public async Task<IActionResult> UpdateStatus(int id, [FromBody] OrderStatusUpdateRequest req)
    {
        var order = await _db.Orders.FindAsync(id);
        if (order == null) return NotFound();

        var role = User.FindFirst(ClaimTypes.Role)?.Value;
        var userBranchId = User.FindFirst("BranchId")?.Value;

        if (role == "BranchManager" && userBranchId != null && order.BranchId != int.Parse(userBranchId))
            return Forbid();

        order.Status = req.Status;
        order.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();

        // Push real-time update to customer tracking the order
        await _hub.Clients.Group(order.OrderNumber)
            .SendAsync("OrderStatusUpdated", new { order.OrderNumber, order.Status, order.UpdatedAt });

        // Also notify branch
        await _hub.Clients.Group($"branch-{order.BranchId}")
            .SendAsync("OrderUpdated", new { order.OrderNumber, order.Status });

        return NoContent();
    }

    [Authorize]
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var order = await _db.Orders.FindAsync(id);
        if (order == null) return NotFound();
        _db.Orders.Remove(order);
        await _db.SaveChangesAsync();
        return NoContent();
    }

    // Public — get order history by phone number
    [HttpGet("history/{phone}")]
    public async Task<IActionResult> GetHistory(string phone)
    {
        var orders = await _db.Orders
            .Include(o => o.Branch)
            .Where(o => o.CustomerPhone == phone)
            .OrderByDescending(o => o.CreatedAt)
            .Select(o => new { o.OrderNumber, o.Status, o.TotalPrice, o.CreatedAt, BranchName = o.Branch != null ? o.Branch.Name : "Unknown", o.DeliveryType })
            .ToListAsync();

        var cakes = await _db.CakeRequests
            .Include(c => c.Branch)
            .Where(c => c.CustomerPhone == phone)
            .OrderByDescending(c => c.CreatedAt)
            .Select(c => new { c.OrderNumber, c.Status, c.CakeType, c.EventDate, c.CreatedAt, BranchName = c.Branch != null ? c.Branch.Name : "Unknown" })
            .ToListAsync();

        return Ok(new { orders, cakeRequests = cakes });
    }

    // Public — cancel a pending order by order number + phone verification
    [HttpPost("{orderNumber}/cancel")]
    public async Task<IActionResult> CancelOrder(string orderNumber, [FromBody] CancelOrderRequest req)
    {
        var order = await _db.Orders.FirstOrDefaultAsync(o => o.OrderNumber == orderNumber);
        if (order == null) return NotFound(new { message = "Order not found" });
        if (order.CustomerPhone != req.Phone)
            return BadRequest(new { message = "Phone number does not match" });
        if (order.Status != "Pending")
            return BadRequest(new { message = "Only pending orders can be cancelled" });
        order.Status = "Cancelled";
        order.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();
        await _hub.Clients.Group(order.OrderNumber).SendAsync("OrderStatusUpdated", new { order.OrderNumber, order.Status, order.UpdatedAt });
        return Ok(new { message = "Order cancelled successfully" });
    }
}
