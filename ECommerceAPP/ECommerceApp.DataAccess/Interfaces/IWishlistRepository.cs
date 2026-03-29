using ECommerceApp.Models.Entities;

namespace ECommerceApp.DataAccess.Interfaces
{
    public interface IWishlistRepository
    {
        Task<IEnumerable<Product>> GetWishlistAsync(int userId);
        Task AddToWishlistAsync(int userId, int productId);
        Task RemoveFromWishlistAsync(int userId, int productId);
        Task<bool> IsInWishlistAsync(int userId, int productId);
    }
}
