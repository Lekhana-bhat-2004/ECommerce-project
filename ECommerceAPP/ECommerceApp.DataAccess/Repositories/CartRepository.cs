using Dapper;
using ECommerceApp.DataAccess.Interfaces;
using ECommerceApp.Models.Entities;

namespace ECommerceApp.DataAccess.Repositories
{
    public class CartRepository : ICartRepository
    {
        private readonly DbConnectionFactory _connectionFactory;

        public CartRepository(DbConnectionFactory connectionFactory)
        {
            _connectionFactory = connectionFactory;
        }

        public async Task<Cart?> GetCartByUserIdAsync(int userId)
        {
            using var connection = _connectionFactory.CreateConnection();

            // Step 1: Get the cart
            var cartSql = @"SELECT * FROM Cart WHERE UserId = @UserId";
            var cart = await connection.QueryFirstOrDefaultAsync<Cart>(
                cartSql, new { UserId = userId });

            if (cart == null) return null;

            // Step 2: Get all items in that cart with product details
            // This is a JOIN - gets product info alongside cart item
            var itemsSql = @"
                SELECT
                    ci.CartItemId, ci.CartId, ci.ProductId,
                    ci.Quantity,   ci.AddedAt,
                    p.Name      AS ProductName,
                    p.Price     AS UnitPrice,
                    p.ImageUrl  AS ProductImageUrl
                FROM CartItems ci
                INNER JOIN Products p ON ci.ProductId = p.ProductId
                WHERE ci.CartId = @CartId";

            var items = await connection.QueryAsync<CartItem>(
                itemsSql, new { CartId = cart.CartId });

            // Step 3: Attach items to the cart object
            cart.Items = items.ToList();

            return cart;
        }

        public async Task<int> CreateCartAsync(int userId)
        {
            using var connection = _connectionFactory.CreateConnection();

            var sql = @"INSERT INTO Cart (UserId)
                        VALUES (@UserId);
                        SELECT SCOPE_IDENTITY();";

            return await connection.ExecuteScalarAsync<int>(
                sql, new { UserId = userId });
        }

        public async Task<bool> AddItemAsync(
            int cartId, int productId, int quantity)
        {
            using var connection = _connectionFactory.CreateConnection();

            // If product already in cart → increase quantity
            // If not → insert new row
            // MERGE handles both cases in one query
            var sql = @"
                IF EXISTS (
                    SELECT 1 FROM CartItems
                    WHERE CartId = @CartId AND ProductId = @ProductId)
                    UPDATE CartItems
                    SET Quantity = Quantity + @Quantity
                    WHERE CartId = @CartId AND ProductId = @ProductId
                ELSE
                    INSERT INTO CartItems (CartId, ProductId, Quantity, AddedAt)
                    VALUES (@CartId, @ProductId, @Quantity, @AddedAt)";

            var rows = await connection.ExecuteAsync(sql, new
            {
                CartId = cartId,
                ProductId = productId,
                Quantity = quantity,
                AddedAt = DateTime.UtcNow
            });
            return rows > 0;
        }

        public async Task<bool> UpdateItemQuantityAsync(
            int cartItemId, int quantity)
        {
            using var connection = _connectionFactory.CreateConnection();

            var sql = @"UPDATE CartItems
                        SET Quantity = @Quantity
                        WHERE CartItemId = @CartItemId";

            var rows = await connection.ExecuteAsync(sql, new
            {
                CartItemId = cartItemId,
                Quantity = quantity
            });
            return rows > 0;
        }

        public async Task<bool> RemoveItemAsync(int cartItemId)
        {
            using var connection = _connectionFactory.CreateConnection();

            var sql = @"DELETE FROM CartItems
                        WHERE CartItemId = @CartItemId";

            var rows = await connection.ExecuteAsync(
                sql, new { CartItemId = cartItemId });
            return rows > 0;
        }

        public async Task<bool> ClearCartAsync(int cartId)
        {
            using var connection = _connectionFactory.CreateConnection();

            // First check if cart actually exists
            var cartExists = await connection.ExecuteScalarAsync<int>(
                "SELECT COUNT(1) FROM Cart WHERE CartId = @CartId",
                new { CartId = cartId });

            if (cartExists == 0)
                return false; // Cart doesn't exist - return false honestly

            // Delete all items (could be 0 items - that's still OK)
            var sql = "DELETE FROM CartItems WHERE CartId = @CartId";
            await connection.ExecuteAsync(sql, new { CartId = cartId });

            // Return true only if cart genuinely exists
            // (even if it was already empty - clearing empty cart = success)
            return true;
        }
    }
}
