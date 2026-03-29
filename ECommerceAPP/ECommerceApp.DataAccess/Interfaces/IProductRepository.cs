using ECommerceApp.Models.Entities;

namespace ECommerceApp.DataAccess.Interfaces
{
    public interface IProductRepository
    {
        // Get all products with optional filters + pagination
        Task<IEnumerable<Product>> GetAllAsync(
            int page,
            int pageSize,  //number of products to be shown per page
            int? categoryId = null,
            string? searchTerm = null); //searching products by text ,can be null

        // Total count for pagination calculation
        Task<int> GetTotalCountAsync(int? categoryId = null, string? searchTerm = null);

        // Get single product by ID
        Task<Product?> GetByIdAsync(int productId);

        // Admin: Create new product
        Task<int> CreateAsync(Product product);

        // Admin: Update product
        Task<bool> UpdateAsync(Product product);

        // Admin: Soft delete (sets IsActive = false)
        Task<bool> DeleteAsync(int productId);

        // Update stock quantity
        Task<bool> UpdateStockAsync(int productId, int newQuantity);
    }
}
