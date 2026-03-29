using ECommerceApp.Models.DTOs.Common;
using ECommerceApp.Models.DTOs.Product;

namespace ECommerceApp.Services.Interfaces
{
    public interface IProductService
    {
        Task<PagedResultDto<ProductDto>> GetProductsAsync(
            int page, int pageSize,
            int? categoryId, string? searchTerm);

        Task<ProductDto?> GetProductByIdAsync(int productId);
        Task<int> CreateProductAsync(CreateProductDto dto);
        Task<bool> UpdateProductAsync(int productId, UpdateProductDto dto);
        Task<bool> DeleteProductAsync(int productId);
    }
}