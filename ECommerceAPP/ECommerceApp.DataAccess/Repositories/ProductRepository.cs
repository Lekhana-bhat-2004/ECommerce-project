using Dapper;
using ECommerceApp.DataAccess.Interfaces;
using ECommerceApp.Models.Entities;

namespace ECommerceApp.DataAccess.Repositories
{
    public class ProductRepository : IProductRepository
    {
        private readonly DbConnectionFactory _connectionFactory;

        public ProductRepository(DbConnectionFactory connectionFactory)
        {
            _connectionFactory = connectionFactory;
        }

        public async Task<IEnumerable<Product>> GetAllAsync(
            int page,
            int pageSize,
            int? categoryId = null,
            string? searchTerm = null)
        {
            using var connection = _connectionFactory.CreateConnection();

            // OFFSET/FETCH = SQL pagination
            // @Offset = how many rows to skip
            // @PageSize = how many rows to take
            var sql = @"
                SELECT
                    p.ProductId, p.Name, p.Description,
                    p.Price, p.StockQuantity, p.ImageUrl,
                    p.IsActive, p.CreatedAt, p.CategoryId,
                    c.Name AS CategoryName
                FROM Products p
                INNER JOIN Categories c ON p.CategoryId = c.CategoryId
                WHERE p.IsActive = 1
                  AND (@CategoryId IS NULL OR p.CategoryId = @CategoryId)
                  AND (@SearchTerm IS NULL OR p.Name LIKE '%' + @SearchTerm + '%')
                ORDER BY p.CreatedAt DESC
                OFFSET @Offset ROWS FETCH NEXT @PageSize ROWS ONLY";

            return await connection.QueryAsync<Product>(sql, new
            {
                CategoryId = categoryId,
                SearchTerm = searchTerm,
                Offset = (page - 1) * pageSize,
                PageSize = pageSize
            });
        }

        public async Task<int> GetTotalCountAsync(
            int? categoryId = null,
            string? searchTerm = null)
        {
            using var connection = _connectionFactory.CreateConnection();

            var sql = @"
                SELECT COUNT(*) FROM Products p
                WHERE p.IsActive = 1
                  AND (@CategoryId IS NULL OR p.CategoryId = @CategoryId)
                  AND (@SearchTerm IS NULL OR p.Name LIKE '%' + @SearchTerm + '%')";

            return await connection.ExecuteScalarAsync<int>(sql, new
            {
                CategoryId = categoryId,
                SearchTerm = searchTerm
            });
        }

        public async Task<Product?> GetByIdAsync(int productId)
        {
            using var connection = _connectionFactory.CreateConnection();

            var sql = @"
                SELECT
                    p.*, c.Name AS CategoryName
                FROM Products p
                INNER JOIN Categories c ON p.CategoryId = c.CategoryId
                WHERE p.ProductId = @ProductId
                AND p.IsActive = 1";

            return await connection.QueryFirstOrDefaultAsync<Product>(
                sql, new { ProductId = productId });
        }

        public async Task<int> CreateAsync(Product product)
        {
            using var connection = _connectionFactory.CreateConnection();

            var sql = @"
                INSERT INTO Products
                    (CategoryId, Name, Description,
                     Price, StockQuantity, ImageUrl)
                VALUES
                    (@CategoryId, @Name, @Description,
                     @Price, @StockQuantity, @ImageUrl);
                SELECT SCOPE_IDENTITY();";

            return await connection.ExecuteScalarAsync<int>(sql, product);
        }

        public async Task<bool> UpdateAsync(Product product)
        {
            using var connection = _connectionFactory.CreateConnection();

            var sql = @"
                UPDATE Products SET
                    CategoryId    = @CategoryId,
                    Name          = @Name,
                    Description   = @Description,
                    Price         = @Price,
                    StockQuantity = @StockQuantity,
                    ImageUrl      = @ImageUrl,
                    UpdatedAt     = GETUTCDATE()
                WHERE ProductId = @ProductId";

            var rows = await connection.ExecuteAsync(sql, product);
            return rows > 0;
        }

        public async Task<bool> DeleteAsync(int productId)
        {
            using var connection = _connectionFactory.CreateConnection();

            // Soft delete - product stays in DB for order history
            var sql = @"UPDATE Products
                        SET IsActive = 0, UpdatedAt = GETUTCDATE()
                        WHERE ProductId = @ProductId";

            var rows = await connection.ExecuteAsync(
                sql, new { ProductId = productId });
            return rows > 0;
        }

        public async Task<bool> UpdateStockAsync(int productId, int newQuantity)
        {
            using var connection = _connectionFactory.CreateConnection();

            // BUSINESS RULE: Stock can never be set negative
            if (newQuantity < 0)
                throw new ArgumentException(
                    "Stock quantity cannot be negative.");

            var sql = @"UPDATE Products
                SET StockQuantity = @Quantity,
                    UpdatedAt     = GETUTCDATE()
                WHERE ProductId   = @ProductId";

            var rows = await connection.ExecuteAsync(sql, new
            {
                ProductId = productId,
                Quantity = newQuantity
            });
            return rows > 0;
        }
    }
}