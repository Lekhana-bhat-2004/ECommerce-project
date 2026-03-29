using ECommerceApp.Models.DTOs.Product;
using ECommerceApp.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ECommerceApp.API.Controllers
{
    // URL: /api/products
    public class ProductsController : BaseController
    {
        private readonly IProductService _productService;

        public ProductsController(IProductService productService)
        {
            _productService = productService;
        }

        // GET /api/products
        // GET /api/products?page=2&categoryId=1&searchTerm=phone
        // No login needed - anyone can browse products
        [HttpGet]
        public async Task<IActionResult> GetProducts(
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 10,
            [FromQuery] int? categoryId = null,
            [FromQuery] string? searchTerm = null)
        {
            var result = await _productService.GetProductsAsync(
                page, pageSize, categoryId, searchTerm);
            return Ok(result);
        }

        // GET /api/products/5
        // Get single product by its ID
        [HttpGet("{id}")]
        public async Task<IActionResult> GetProduct(int id)
        {
            var product = await _productService.GetProductByIdAsync(id);

            if (product == null)
                return NotFound(new
                {
                    message = $"Product with ID {id} not found"
                });

            return Ok(product);
        }

        // POST /api/products
        // Only Admin can create products
        // [Authorize(Roles = "Admin")] = must be logged in as Admin
        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> CreateProduct(
            [FromBody] CreateProductDto dto)
        {
            var productId = await _productService.CreateProductAsync(dto);
            return StatusCode(201, new
            {
                message = "Product created successfully",
                productId = productId
            });
        }

        // PUT /api/products/5
        // Update product with id 5
        [HttpPut("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UpdateProduct(
            int id, [FromBody] UpdateProductDto dto)
        {
            await _productService.UpdateProductAsync(id, dto);
            return Ok(new { message = "Product updated successfully" });
        }

        // DELETE /api/products/5
        // Soft delete product with id 5
        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> DeleteProduct(int id)
        {
            await _productService.DeleteProductAsync(id);
            return Ok(new { message = "Product deleted successfully" });
        }
    }
}
