using ECommerceApp.Models.DTOs.Common;
using ECommerceApp.Models.DTOs.Product;
using ECommerceApp.DataAccess.Interfaces;
using ECommerceApp.Models.Entities;
using ECommerceApp.Services.Interfaces;

namespace ECommerceApp.Services.Implementations
{
    public class ProductService : IProductService
    {
        private readonly IProductRepository _productRepo;

        public ProductService(IProductRepository productRepo)
        {
            _productRepo = productRepo;
        }

        public async Task<PagedResultDto<ProductDto>> GetProductsAsync(
            int page, int pageSize,
            int? categoryId, string? searchTerm)
        {
            // BUSINESS RULE: page size limits
            if (pageSize > 50) pageSize = 50;
            if (page < 1) page = 1;

            // Get data from repository
            var products = await _productRepo.GetAllAsync(
                page, pageSize, categoryId, searchTerm);

            var totalCount = await _productRepo.GetTotalCountAsync(
                categoryId, searchTerm);

            // LINQ + Lambda: transform entities → DTOs
            // This is where LINQ from your requirements is used!
            var productDtos = products.Select(p => new ProductDto
            {
                ProductId = p.ProductId,
                Name = p.Name,
                Description = p.Description,
                Price = p.Price,
                StockQuantity = p.StockQuantity,
                ImageUrl = p.ImageUrl,
                CategoryId = p.CategoryId,
                CategoryName = p.CategoryName,
                InStock = p.StockQuantity > 0
            }).ToList();

            // Return paginated result using our Generic DTO
            return new PagedResultDto<ProductDto>
            {
                Data = productDtos,
                TotalCount = totalCount,
                Page = page,
                PageSize = pageSize
            };
        }

        public async Task<ProductDto?> GetProductByIdAsync(int productId)
        {
            var product = await _productRepo.GetByIdAsync(productId);

            if (product == null) return null;

            // Map entity → DTO using Lambda
            return new ProductDto
            {
                ProductId = product.ProductId,
                Name = product.Name,
                Description = product.Description,
                Price = product.Price,
                StockQuantity = product.StockQuantity,
                ImageUrl = product.ImageUrl,
                CategoryId = product.CategoryId,
                CategoryName = product.CategoryName,
                InStock = product.StockQuantity > 0
            };
        }

        public async Task<int> CreateProductAsync(CreateProductDto dto)
        {
            // BUSINESS RULE: Price must be positive
            if (dto.Price <= 0)
                throw new ArgumentException(
                    "Product price must be greater than zero.");

            // BUSINESS RULE: Stock can't be negative
            if (dto.StockQuantity < 0)
                throw new ArgumentException(
                    "Stock quantity cannot be negative.");

            var product = new Product
            {
                CategoryId = dto.CategoryId,
                Name = dto.Name.Trim(),
                Description = dto.Description,
                Price = dto.Price,
                StockQuantity = dto.StockQuantity,
                ImageUrl = dto.ImageUrl
            };

            return await _productRepo.CreateAsync(product);
        }

        public async Task<bool> UpdateProductAsync(
            int productId, UpdateProductDto dto)
        {
            // Check product exists first
            var existing = await _productRepo.GetByIdAsync(productId);
            if (existing == null)
                throw new KeyNotFoundException(
                    $"Product with ID {productId} not found.");

            if (dto.Price <= 0)
                throw new ArgumentException(
                    "Product price must be greater than zero.");

            existing.Name = dto.Name.Trim();
            existing.Description = dto.Description;
            existing.Price = dto.Price;
            existing.StockQuantity = dto.StockQuantity;
            existing.CategoryId = dto.CategoryId;
            existing.ImageUrl = dto.ImageUrl;

            return await _productRepo.UpdateAsync(existing);
        }

        public async Task<bool> DeleteProductAsync(int productId)
        {
            var existing = await _productRepo.GetByIdAsync(productId);
            if (existing == null)
                throw new KeyNotFoundException(
                    $"Product with ID {productId} not found.");

            return await _productRepo.DeleteAsync(productId);
        }
    }
}