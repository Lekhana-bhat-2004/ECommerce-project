using ECommerceApp.Models.Entities;

namespace ECommerceApp.DataAccess.Interfaces
{
    public interface IInventoryRepository
    {
        // Get full history for one product
        Task<IEnumerable<Inventory>> GetByProductIdAsync(int productId);

        // Record a new stock movement
        Task<int> AddMovementAsync(Inventory inventory);

        // Get recent movements (admin dashboard)
        Task<IEnumerable<Inventory>> GetRecentMovementsAsync(int count = 20);
    }
}