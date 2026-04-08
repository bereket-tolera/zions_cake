using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PastryBackend.Data;
using PastryBackend.DTOs;
using PastryBackend.Models;

namespace PastryBackend.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "SuperAdmin")]
public class StaffController : ControllerBase
{
    private readonly AppDbContext _db;
    public StaffController(AppDbContext db) => _db = db;

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var staff = await _db.Users
            .Include(u => u.Branch)
            .Select(u => new StaffDto(u.Id, u.Username, u.Role, u.BranchId, u.Branch != null ? u.Branch.Name : null, u.CreatedAt))
            .ToListAsync();
        return Ok(staff);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateStaffRequest req)
    {
        if (await _db.Users.AnyAsync(u => u.Username == req.Username))
            return BadRequest(new { message = "Username already taken" });

        var user = new User
        {
            Username = req.Username,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(req.Password),
            Role = req.Role,
            BranchId = req.BranchId
        };
        _db.Users.Add(user);
        await _db.SaveChangesAsync();
        return Ok(new StaffDto(user.Id, user.Username, user.Role, user.BranchId, null, user.CreatedAt));
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var user = await _db.Users.FindAsync(id);
        if (user == null) return NotFound();
        _db.Users.Remove(user);
        await _db.SaveChangesAsync();
        return NoContent();
    }
}
