using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PastryBackend.Data;
using PastryBackend.DTOs;
using PastryBackend.Models;

namespace PastryBackend.Controllers;

[ApiController]
[Route("api/[controller]")]
public class BranchesController : ControllerBase
{
    private readonly AppDbContext _db;
    public BranchesController(AppDbContext db) => _db = db;

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var branches = await _db.Branches
            .Where(b => b.IsActive)
            .Select(b => new BranchDto(b.Id, b.Name, b.Address, b.Phone, b.IsActive, b.OpeningHours))
            .ToListAsync();
        return Ok(branches);
    }

    [Authorize(Roles = "SuperAdmin")]
    [HttpGet("all")]
    public async Task<IActionResult> GetAllAdmin()
    {
        var branches = await _db.Branches
            .Select(b => new BranchDto(b.Id, b.Name, b.Address, b.Phone, b.IsActive, b.OpeningHours))
            .ToListAsync();
        return Ok(branches);
    }

    [Authorize(Roles = "SuperAdmin")]
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateBranchRequest req)
    {
        var branch = new Branch { Name = req.Name, Address = req.Address, Phone = req.Phone, OpeningHours = req.OpeningHours };
        _db.Branches.Add(branch);
        await _db.SaveChangesAsync();
        return Ok(new BranchDto(branch.Id, branch.Name, branch.Address, branch.Phone, branch.IsActive, branch.OpeningHours));
    }

    [Authorize(Roles = "SuperAdmin")]
    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateBranchRequest req)
    {
        var branch = await _db.Branches.FindAsync(id);
        if (branch == null) return NotFound();
        branch.Name = req.Name; branch.Address = req.Address;
        branch.Phone = req.Phone; branch.IsActive = req.IsActive;
        branch.OpeningHours = req.OpeningHours;
        await _db.SaveChangesAsync();
        return NoContent();
    }

    [Authorize(Roles = "SuperAdmin")]
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var branch = await _db.Branches.FindAsync(id);
        if (branch == null) return NotFound();
        branch.IsActive = false;
        await _db.SaveChangesAsync();
        return NoContent();
    }
}
