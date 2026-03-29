using ECommerceApp.Models.Entities;

namespace ECommerceApp.DataAccess.Interfaces
{
    public interface ICartRepository
    {
        // Get cart with all items for a user
        Task<Cart?> GetCartByUserIdAsync(int userId);

        // Create a new empty cart for user
        Task<int> CreateCartAsync(int userId);

        // Add product to cart
        Task<bool> AddItemAsync(int cartId, int productId, int quantity);

        // Change quantity of item already in cart
        Task<bool> UpdateItemQuantityAsync(int cartItemId, int quantity);

        // Remove one item from cart
        Task<bool> RemoveItemAsync(int cartItemId);

        // Empty the entire cart (called after order placed)
        Task<bool> ClearCartAsync(int cartId);
    }
}
