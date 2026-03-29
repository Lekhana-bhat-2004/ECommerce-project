using ECommerceApp.Models.Entities;
using ECommerceApp.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ECommerceApp.API.Controllers
{
    // URL: /api/categories
    public class CategoriesController : BaseController
    {
        private readonly ICategoryService _categoryService;

        public CategoriesController(ICategoryService categoryService)
        {
            _categoryService = categoryService;
        }

        // GET /api/categories
        // Anyone can see categories
        // Used to populate filter dropdown in shop
        [HttpGet]
        public async Task<IActionResult> GetCategories()
        {
            var categories = await _categoryService.GetAllAsync();
            return Ok(categories);
        }

        // POST /api/categories
        // Only Admin can create categories
        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> CreateCategory(
            [FromBody] Category category)
        {
            var id = await _categoryService.CreateAsync(category);
            return StatusCode(201, new
            {
                message = "Category created successfully",
                categoryId = id
            });
        }

        // PUT /api/categories/3
        [HttpPut("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UpdateCategory(
            int id, [FromBody] Category category)
        {
            category.CategoryId = id;
            await _categoryService.UpdateAsync(category);
            return Ok(new { message = "Category updated successfully" });
        }

        // DELETE /api/categories/3
        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> DeleteCategory(int id)
        {
            await _categoryService.DeleteAsync(id);
            return Ok(new { message = "Category deleted successfully" });
        }
    }
}
