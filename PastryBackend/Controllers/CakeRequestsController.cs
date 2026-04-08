using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using PastryBackend.Data;
using PastryBackend.DTOs;
using PastryBackend.Hubs;
using PastryBackend.Models;

namespace PastryBackend.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CakeRequestsController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly IHubContext<OrderHub> _hub;

    public CakeRequestsController(AppDbContext db, IHubContext<OrderHub> hub)
    {
        _db = db; _hub = hub;
    }

    // Public — submit custom cake request
    [EnableRateLimiting("public")]
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateCakeRequestDto req)
    {
        if (!ModelState.IsValid)
            return BadRequest(ModelState);

        if (req.BranchId <= 0)
            return BadRequest(new { message = "Please select a valid branch" });

        if (req.EventDate <= DateTime.UtcNow)
            return BadRequest(new { message = "Event date must be in the future" });

        var branch = await _db.Branches.FindAsync(req.BranchId);
        if (branch == null || !branch.IsActive)
            return BadRequest(new { message = "Selected branch is not available" });

        var count = await _db.CakeRequests.CountAsync() + 1;
        var orderNumber = $"ZPC-{count:D4}";

        var cakeRequest = new CakeRequest
        {
            OrderNumber = orderNumber,
            CustomerName = req.CustomerName,
            CustomerPhone = req.CustomerPhone,
            CakeType = req.CakeType,
            Size = req.Size,
            Flavor = req.Flavor,
            Message = req.Message,
            SpecialInstructions = req.SpecialInstructions,
            EventDate = req.EventDate,
            BranchId = req.BranchId
        };

        try
        {
            _db.CakeRequests.Add(cakeRequest);
            await _db.SaveChangesAsync();

            await _hub.Clients.Group($"branch-{req.BranchId}")
                .SendAsync("NewCakeRequest", new { orderNumber, req.CustomerName, req.CakeType });

            return Ok(new { orderNumber, message = "Custom cake request submitted successfully" });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { message = "Failed to submit request. Please try again.", detail = ex.Message });
        }
    }

    [Authorize]
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] string? status, [FromQuery] int? branchId)
    {
        var role = User.FindFirst(ClaimTypes.Role)?.Value;
        var userBranchId = User.FindFirst("BranchId")?.Value;

        var query = _db.CakeRequests.Include(c => c.Branch).AsQueryable();

        if (role == "BranchManager" && userBranchId != null)
            query = query.Where(c => c.BranchId == int.Parse(userBranchId));
        else if (branchId.HasValue)
            query = query.Where(c => c.BranchId == branchId);

        if (!string.IsNullOrEmpty(status))
            query = query.Where(c => c.Status == status);

        var requests = await query.OrderByDescending(c => c.CreatedAt)
            .Select(c => new {
                c.Id, c.OrderNumber, c.CustomerName, c.CustomerPhone,
                c.CakeType, c.Size, c.Flavor, c.Message, c.SpecialInstructions,
                c.EventDate, c.Status, c.BranchId,
                BranchName = c.Branch != null ? c.Branch.Name : "Unknown",
                c.CreatedAt, c.UpdatedAt
            })
            .ToListAsync();
        return Ok(requests);
    }

    [Authorize]
    [HttpPatch("{id}/status")]
    public async Task<IActionResult> UpdateStatus(int id, [FromBody] OrderStatusUpdateRequest req)
    {
        var cake = await _db.CakeRequests.FindAsync(id);
        if (cake == null) return NotFound();

        var role = User.FindFirst(ClaimTypes.Role)?.Value;
        var userBranchId = User.FindFirst("BranchId")?.Value;

        if (role == "BranchManager" && userBranchId != null && cake.BranchId != int.Parse(userBranchId))
            return Forbid();

        cake.Status = req.Status;
        cake.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();

        await _hub.Clients.Group(cake.OrderNumber)
            .SendAsync("OrderStatusUpdated", new { cake.OrderNumber, cake.Status, cake.UpdatedAt });

        return NoContent();
    }

    [Authorize]
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var cake = await _db.CakeRequests.FindAsync(id);
        if (cake == null) return NotFound();
        _db.CakeRequests.Remove(cake);
        await _db.SaveChangesAsync();
        return NoContent();
    }
}
