using Dapper;
using ECommerceApp.DataAccess.Interfaces;
using ECommerceApp.Models.Entities;

namespace ECommerceApp.DataAccess.Repositories
{
    public class WishlistRepository : IWishlistRepository
    {
        private readonly DbConnectionFactory _connectionFactory;
        public WishlistRepository(DbConnectionFactory connectionFactory)
        {
            _connectionFactory = connectionFactory;
        }

        public async Task<IEnumerable<Product>> GetWishlistAsync(int userId)
        {
            using var connection = _connectionFactory.CreateConnection();
            var sql = @"
                SELECT p.*
                FROM Wishlist w
                INNER JOIN Products p ON w.ProductId = p.ProductId
                WHERE w.UserId = @UserId";
            return await connection.QueryAsync<Product>(sql, new { UserId = userId });
        }

        public async Task AddToWishlistAsync(int userId, int productId)
        {
            using var connection = _connectionFactory.CreateConnection();
            var sql = @"
                IF NOT EXISTS (
                    SELECT 1 FROM Wishlist 
                    WHERE UserId = @UserId AND ProductId = @ProductId
                )
                INSERT INTO Wishlist (UserId, ProductId)
                VALUES (@UserId, @ProductId)";
            await connection.ExecuteAsync(sql, new { UserId = userId, ProductId = productId });
        }

        public async Task RemoveFromWishlistAsync(int userId, int productId)
        {
            using var connection = _connectionFactory.CreateConnection();
            var sql = "DELETE FROM Wishlist WHERE UserId = @UserId AND ProductId = @ProductId";
            await connection.ExecuteAsync(sql, new { UserId = userId, ProductId = productId });
        }

        public async Task<bool> IsInWishlistAsync(int userId, int productId)
        {
            using var connection = _connectionFactory.CreateConnection();
            var sql = "SELECT COUNT(1) FROM Wishlist WHERE UserId = @UserId AND ProductId = @ProductId";
            var count = await connection.ExecuteScalarAsync<int>(sql, new { UserId = userId, ProductId = productId });
            return count > 0;
        }
    }
}
