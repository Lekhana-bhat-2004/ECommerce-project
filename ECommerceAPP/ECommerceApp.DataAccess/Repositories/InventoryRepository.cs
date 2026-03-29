using Dapper;
using ECommerceApp.DataAccess.Interfaces;
using ECommerceApp.Models.Entities;

namespace ECommerceApp.DataAccess.Repositories
{
    public class InventoryRepository : IInventoryRepository
    {
        private readonly DbConnectionFactory _connectionFactory;

        public InventoryRepository(DbConnectionFactory connectionFactory)
        {
            _connectionFactory = connectionFactory;
        }

        public async Task<IEnumerable<Inventory>> GetByProductIdAsync(int productId)
        {
            using var connection = _connectionFactory.CreateConnection();

            var sql = @"
                SELECT i.*, p.Name AS ProductName
                FROM Inventory i
                INNER JOIN Products p ON i.ProductId = p.ProductId
                WHERE i.ProductId = @ProductId
                ORDER BY i.CreatedAt DESC";

            return await connection.QueryAsync<Inventory>(
                sql, new { ProductId = productId });
        }

        public async Task<int> AddMovementAsync(Inventory inventory)
        {
            using var connection = _connectionFactory.CreateConnection();

            var sql = @"
                INSERT INTO Inventory
                    (ProductId, QuantityChanged, MovementType,
                     ReferenceOrderId, Notes, CreatedBy)
                VALUES
                    (@ProductId, @QuantityChanged, @MovementType,
                     @ReferenceOrderId, @Notes, @CreatedBy);
                SELECT SCOPE_IDENTITY();";

            return await connection.ExecuteScalarAsync<int>(sql, inventory);
        }

        public async Task<IEnumerable<Inventory>> GetRecentMovementsAsync(
            int count = 20)
        {
            using var connection = _connectionFactory.CreateConnection();

            var sql = @"
                SELECT TOP (@Count) i.*, p.Name AS ProductName
                FROM Inventory i
                INNER JOIN Products p ON i.ProductId = p.ProductId
                ORDER BY i.CreatedAt DESC";

            return await connection.QueryAsync<Inventory>(
                sql, new { Count = count });
        }
    }
}
