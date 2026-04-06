using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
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

    // Public - frontend reads this
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] string? category)
    {
        var query = _db.MenuItems.Where(m => m.IsAvailable);
        if (!string.IsNullOrEmpty(category))
            query = query.Where(m => m.Category == category);

        var items = await query.Select(m => new MenuItemDto(
            m.Id, m.Name, m.Category, m.Ingredients, m.Price, m.ImageUrl, m.IsAvailable
        )).ToListAsync();

        return Ok(items);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var item = await _db.MenuItems.FindAsync(id);
        if (item == null) return NotFound();
        return Ok(new MenuItemDto(item.Id, item.Name, item.Category, item.Ingredients, item.Price, item.ImageUrl, item.IsAvailable));
    }

    // Admin only
    [Authorize(Roles = "Admin")]
    [HttpGet("all")]
    public async Task<IActionResult> GetAllAdmin()
    {
        var items = await _db.MenuItems.Select(m => new MenuItemDto(
            m.Id, m.Name, m.Category, m.Ingredients, m.Price, m.ImageUrl, m.IsAvailable
        )).ToListAsync();
        return Ok(items);
    }

    [Authorize(Roles = "Admin")]
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateMenuItemRequest request)
    {
        var item = new MenuItem
        {
            Name = request.Name,
            Category = request.Category,
            Ingredients = request.Ingredients,
            Price = request.Price,
            ImageUrl = request.ImageUrl
        };
        _db.MenuItems.Add(item);
        await _db.SaveChangesAsync();
        return CreatedAtAction(nameof(GetById), new { id = item.Id },
            new MenuItemDto(item.Id, item.Name, item.Category, item.Ingredients, item.Price, item.ImageUrl, item.IsAvailable));
    }

    [Authorize(Roles = "Admin")]
    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateMenuItemRequest request)
    {
        var item = await _db.MenuItems.FindAsync(id);
        if (item == null) return NotFound();

        item.Name = request.Name;
        item.Category = request.Category;
        item.Ingredients = request.Ingredients;
        item.Price = request.Price;
        item.ImageUrl = request.ImageUrl;
        item.IsAvailable = request.IsAvailable;

        await _db.SaveChangesAsync();
        return NoContent();
    }

    [Authorize(Roles = "Admin")]
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var item = await _db.MenuItems.FindAsync(id);
        if (item == null) return NotFound();
        _db.MenuItems.Remove(item);
        await _db.SaveChangesAsync();
        return NoContent();
    }
}
