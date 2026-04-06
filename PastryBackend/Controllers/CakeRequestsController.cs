using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PastryBackend.Data;
using PastryBackend.DTOs;
using PastryBackend.Models;

namespace PastryBackend.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CakeRequestsController : ControllerBase
{
    private readonly AppDbContext _db;

    public CakeRequestsController(AppDbContext db) => _db = db;

    // Public - customers submit custom cake requests
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateCakeRequestDto request)
    {
        var cakeRequest = new CakeRequest
        {
            CustomerName = request.CustomerName,
            CustomerPhone = request.CustomerPhone,
            CakeType = request.CakeType,
            Size = request.Size,
            Flavor = request.Flavor,
            Message = request.Message,
            SpecialInstructions = request.SpecialInstructions,
            EventDate = request.EventDate
        };
        _db.CakeRequests.Add(cakeRequest);
        await _db.SaveChangesAsync();
        return Ok(new { message = "Custom cake request submitted successfully" });
    }

    // Admin only
    [Authorize(Roles = "Admin")]
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] string? status)
    {
        var query = _db.CakeRequests.AsQueryable();
        if (!string.IsNullOrEmpty(status))
            query = query.Where(r => r.Status == status);

        var requests = await query.OrderByDescending(r => r.CreatedAt).ToListAsync();
        return Ok(requests);
    }

    [Authorize(Roles = "Admin")]
    [HttpPatch("{id}/status")]
    public async Task<IActionResult> UpdateStatus(int id, [FromBody] UpdateOrderStatusRequest request)
    {
        var cakeRequest = await _db.CakeRequests.FindAsync(id);
        if (cakeRequest == null) return NotFound();
        cakeRequest.Status = request.Status;
        await _db.SaveChangesAsync();
        return NoContent();
    }

    [Authorize(Roles = "Admin")]
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var cakeRequest = await _db.CakeRequests.FindAsync(id);
        if (cakeRequest == null) return NotFound();
        _db.CakeRequests.Remove(cakeRequest);
        await _db.SaveChangesAsync();
        return NoContent();
    }
}
