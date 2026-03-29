using Dapper;
using ECommerceApp.DataAccess.Interfaces;
using ECommerceApp.Models.Entities;

namespace ECommerceApp.DataAccess.Repositories
{
    public class CategoryRepository : ICategoryRepository
    {
        private readonly DbConnectionFactory _connectionFactory;

        public CategoryRepository(DbConnectionFactory connectionFactory)
        {
            _connectionFactory = connectionFactory;
        }

        public async Task<IEnumerable<Category>> GetAllAsync()
        {
            using var connection = _connectionFactory.CreateConnection();

            var sql = @"SELECT * FROM Categories
                        WHERE IsActive = 1
                        ORDER BY Name";

            // QueryAsync returns multiple rows as IEnumerable
            return await connection.QueryAsync<Category>(sql);
        }

        public async Task<Category?> GetByIdAsync(int categoryId)
        {
            using var connection = _connectionFactory.CreateConnection();

            var sql = @"SELECT * FROM Categories
                        WHERE CategoryId = @CategoryId
                        AND IsActive = 1";

            return await connection.QueryFirstOrDefaultAsync<Category>(
                sql, new { CategoryId = categoryId });
        }

        public async Task<int> CreateAsync(Category category)
        {
            using var connection = _connectionFactory.CreateConnection();

            var sql = @"INSERT INTO Categories (Name, Description)
                        VALUES (@Name, @Description);
                        SELECT SCOPE_IDENTITY();";

            return await connection.ExecuteScalarAsync<int>(sql, category);
        }

        public async Task<bool> UpdateAsync(Category category)
        {
            using var connection = _connectionFactory.CreateConnection();

            var sql = @"UPDATE Categories SET
                            Name        = @Name,
                            Description = @Description
                        WHERE CategoryId = @CategoryId";

            var rows = await connection.ExecuteAsync(sql, category);
            return rows > 0;
        }

        public async Task<bool> DeleteAsync(int categoryId)
        {
            using var connection = _connectionFactory.CreateConnection();

            // Soft delete - never actually remove data!
            var sql = @"UPDATE Categories
                        SET IsActive = 0
                        WHERE CategoryId = @CategoryId";

            var rows = await connection.ExecuteAsync(
                sql, new { CategoryId = categoryId });
            return rows > 0;
        }
    }
}
