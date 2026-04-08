using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using PastryBackend.Data;
using PastryBackend.DTOs;
using PastryBackend.Models;

namespace PastryBackend.Controllers;

[ApiController]
[Route("api/[controller]")]
public class MenuItemsController : ControllerBase
{
    private readonly AppDbContext _db;
    public MenuItemsController(AppDbContext db) => _db = db;

    // Public — customers browse menu (filter by branch and/or category)
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] string? category, [FromQuery] int? branchId)
    {
        var query = _db.MenuItems.Where(m => m.IsAvailable);
        if (!string.IsNullOrEmpty(category)) query = query.Where(m => m.Category == category);
        if (branchId.HasValue) query = query.Where(m => m.BranchId == branchId);

        var items = await query.Select(m => new MenuItemDto(
            m.Id, m.Name, m.Category, m.Ingredients, m.Price, m.ImageUrl, m.IsAvailable, m.BranchId
        )).ToListAsync();
        return Ok(items);
    }

    // Admin — SuperAdmin sees all (optionally filtered by branch), BranchManager sees own
    [Authorize]
    [HttpGet("all")]
    public async Task<IActionResult> GetAllAdmin([FromQuery] int? branchId)
    {
        var role = User.FindFirst(ClaimTypes.Role)?.Value;
        var userBranchId = User.FindFirst("BranchId")?.Value;

        var query = _db.MenuItems.Include(m => m.Branch).AsQueryable();

        if (role == "BranchManager" && userBranchId != null)
            query = query.Where(m => m.BranchId == int.Parse(userBranchId));
        else if (branchId.HasValue)
            query = query.Where(m => m.BranchId == branchId);

        var items = await query.Select(m => new MenuItemDto(
            m.Id, m.Name, m.Category, m.Ingredients, m.Price, m.ImageUrl, m.IsAvailable, m.BranchId
        )).ToListAsync();
        return Ok(items);
    }

    // BranchManager only — add item to their branch
    [Authorize(Roles = "BranchManager")]
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateMenuItemRequest request)
    {
        if (!ModelState.IsValid)
            return BadRequest(ModelState);
        var userBranchId = User.FindFirst("BranchId")?.Value;
        if (userBranchId == null) return Forbid();

        var item = new MenuItem
        {
            Name = request.Name,
            Category = request.Category,
            Ingredients = request.Ingredients,
            Price = request.Price,
            ImageUrl = request.ImageUrl,
            BranchId = int.Parse(userBranchId)
        };
        _db.MenuItems.Add(item);
        await _db.SaveChangesAsync();
        return CreatedAtAction(nameof(GetAll), new { id = item.Id },
            new MenuItemDto(item.Id, item.Name, item.Category, item.Ingredients, item.Price, item.ImageUrl, item.IsAvailable, item.BranchId));
    }

    // BranchManager only — edit their own items
    [Authorize(Roles = "BranchManager")]
    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateMenuItemRequest request)
    {
        if (!ModelState.IsValid)
            return BadRequest(ModelState);
        var userBranchId = User.FindFirst("BranchId")?.Value;
        var item = await _db.MenuItems.FindAsync(id);
        if (item == null) return NotFound();
        if (userBranchId == null || item.BranchId != int.Parse(userBranchId)) return Forbid();

        item.Name = request.Name;
        item.Category = request.Category;
        item.Ingredients = request.Ingredients;
        item.Price = request.Price;
        item.ImageUrl = request.ImageUrl;
        item.IsAvailable = request.IsAvailable;
        await _db.SaveChangesAsync();
        return NoContent();
    }

    // BranchManager only — delete their own items
    [Authorize(Roles = "BranchManager")]
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var userBranchId = User.FindFirst("BranchId")?.Value;
        var item = await _db.MenuItems.FindAsync(id);
        if (item == null) return NotFound();
        if (userBranchId == null || item.BranchId != int.Parse(userBranchId)) return Forbid();

        _db.MenuItems.Remove(item);
        await _db.SaveChangesAsync();
        return NoContent();
    }
}
