using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using PastryBackend.Data;
using PastryBackend.DTOs;
using PastryBackend.Models;

namespace PastryBackend.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ContactController : ControllerBase
{
    private readonly AppDbContext _db;

    public ContactController(AppDbContext db) => _db = db;

    [EnableRateLimiting("public")]
    [HttpPost]
    public async Task<IActionResult> Send([FromBody] CreateContactMessageRequest request)
    {
        if (!ModelState.IsValid)
            return BadRequest(ModelState);
        var msg = new ContactMessage
        {
            Name = request.Name,
            Phone = request.Phone,
            Message = request.Message
        };
        _db.ContactMessages.Add(msg);
        await _db.SaveChangesAsync();
        return Ok(new { message = "Message sent successfully" });
    }

    [Authorize]
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] bool? unreadOnly)
    {
        var query = _db.ContactMessages.AsQueryable();
        if (unreadOnly == true)
            query = query.Where(m => !m.IsRead);
        var messages = await query.OrderByDescending(m => m.CreatedAt).ToListAsync();
        return Ok(messages);
    }

    [Authorize]
    [HttpPatch("{id}/read")]
    public async Task<IActionResult> MarkRead(int id)
    {
        var msg = await _db.ContactMessages.FindAsync(id);
        if (msg == null) return NotFound();
        msg.IsRead = true;
        await _db.SaveChangesAsync();
        return NoContent();
    }

    [Authorize]
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var msg = await _db.ContactMessages.FindAsync(id);
        if (msg == null) return NotFound();
        _db.ContactMessages.Remove(msg);
        await _db.SaveChangesAsync();
        return NoContent();
    }
}
