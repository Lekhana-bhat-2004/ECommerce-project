
using ECommerceApp.Models.Entities;

namespace ECommerceApp.Services.Interfaces
{
    // Defines what operations are available for Inventory
    public interface IInventoryService
    {
        // Get full stock history for one product
        Task<IEnumerable<Inventory>> GetByProductIdAsync(int productId);

        // Get latest 20 stock movements for admin dashboard
        Task<IEnumerable<Inventory>> GetRecentMovementsAsync(int count);

        // Record a new stock movement (admin adds stock)
        Task<int> AddMovementAsync(Inventory inventory);
    }
}
