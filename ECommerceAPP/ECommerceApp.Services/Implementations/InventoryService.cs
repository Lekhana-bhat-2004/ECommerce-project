using ECommerceApp.DataAccess.Interfaces;
using ECommerceApp.Models.Entities;
using ECommerceApp.Services.Interfaces;

namespace ECommerceApp.Services.Implementations
{
    public class InventoryService : IInventoryService
    {
        private readonly IInventoryRepository _repo;

        public InventoryService(IInventoryRepository repo)
        {
            _repo = repo;
        }

        public async Task<IEnumerable<Inventory>> GetByProductIdAsync(
            int productId)
            => await _repo.GetByProductIdAsync(productId);

        public async Task<IEnumerable<Inventory>> GetRecentMovementsAsync(
            int count)
            => await _repo.GetRecentMovementsAsync(count);

        public async Task<int> AddMovementAsync(Inventory inventory)
        {
            // Business rule: always have a note for audit trail
            if (string.IsNullOrWhiteSpace(inventory.Notes))
                inventory.Notes = $"{inventory.MovementType} movement";

            return await _repo.AddMovementAsync(inventory);
        }
    }
}

