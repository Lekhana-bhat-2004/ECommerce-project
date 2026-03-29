using ECommerceApp.Models.Entities;

namespace ECommerceApp.Services.Interfaces
{
    // Defines what operations are available for Categories
    public interface ICategoryService
    {
        // Get all categories for the filter dropdown
        Task<IEnumerable<Category>> GetAllAsync();

        Task<Category?> GetByIdAsync(int id);

        // Admin creates new category
        Task<int> CreateAsync(Category category);

        Task<bool> UpdateAsync(Category category);

        Task<bool> DeleteAsync(int id);
    }
}
