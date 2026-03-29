using ECommerceApp.DataAccess.Interfaces;
using ECommerceApp.Models.Entities;
using ECommerceApp.Services.Interfaces;

namespace ECommerceApp.Services.Implementations
{
    public class CategoryService : ICategoryService
    {
        // ICategoryRepository injected via constructor
        private readonly ICategoryRepository _repo;

        public CategoryService(ICategoryRepository repo)
        {
            _repo = repo;
        }

        // Gets all active categories
        // Used in shop page filter dropdown
        public async Task<IEnumerable<Category>> GetAllAsync()
            => await _repo.GetAllAsync();

        public async Task<Category?> GetByIdAsync(int id)
            => await _repo.GetByIdAsync(id);

        public async Task<int> CreateAsync(Category category)
        {
            // Business rule: name cannot be empty
            if (string.IsNullOrWhiteSpace(category.Name))
                throw new ArgumentException(
                    "Category name cannot be empty.");

            return await _repo.CreateAsync(category);
        }

        public async Task<bool> UpdateAsync(Category category)
            => await _repo.UpdateAsync(category);

        public async Task<bool> DeleteAsync(int id)
        {
            // Make sure category exists before deleting
            var existing = await _repo.GetByIdAsync(id);
            if (existing == null)
                throw new KeyNotFoundException(
                    $"Category with ID {id} not found.");

            return await _repo.DeleteAsync(id);
        }
    }
}
