using Dapper;
using ECommerceApp.DataAccess.Interfaces;
using ECommerceApp.Models.Entities;

namespace ECommerceApp.DataAccess.Repositories
{
    public class UserRepository : IUserRepository
    {
        private readonly DbConnectionFactory _connectionFactory;

        // Constructor Injection - DI gives us the connection factory
        public UserRepository(DbConnectionFactory connectionFactory)
        {
            _connectionFactory = connectionFactory;
        }

        public async Task<User?> GetByIdAsync(int userId)
        {
            // using = automatically closes connection when done
            using var connection = _connectionFactory.CreateConnection();

            var sql = @"SELECT * FROM Users
                        WHERE UserId = @UserId
                        AND IsActive = 1";

            // Dapper magic: runs SQL, maps result to User object
            return await connection.QueryFirstOrDefaultAsync<User>(
                sql, new { UserId = userId });
        }

        public async Task<User?> GetByEmailAsync(string email)
        {
            using var connection = _connectionFactory.CreateConnection();

            var sql = @"SELECT * FROM Users
                        WHERE Email = @Email
                        AND IsActive = 1";

            return await connection.QueryFirstOrDefaultAsync<User>(
                sql, new { Email = email });
        }

        public async Task<int> CreateAsync(User user)
        {
            using var connection = _connectionFactory.CreateConnection();

            // INSERT and get back the new ID in one query
            var sql = @"INSERT INTO Users
                            (Email, PasswordHash, FirstName, LastName, Role)
                        VALUES
                            (@Email, @PasswordHash, @FirstName, @LastName, @Role);
                        SELECT SCOPE_IDENTITY();";

            // ExecuteScalarAsync returns the new UserId
            return await connection.ExecuteScalarAsync<int>(sql, new
            {
                user.Email,
                user.PasswordHash,
                user.FirstName,
                user.LastName,
                user.Role
            });
        }

        public async Task<bool> UpdateAsync(User user)
        {
            using var connection = _connectionFactory.CreateConnection();

            var sql = @"UPDATE Users SET
                            FirstName = @FirstName,
                            LastName  = @LastName,
                            UpdatedAt = GETUTCDATE()
                        WHERE UserId = @UserId";

            // Execute returns number of rows affected
            var rows = await connection.ExecuteAsync(sql, new
            {
                user.FirstName, user.LastName,user.UserId
            });
            return rows > 0;
        }

        public async Task<bool> EmailExistsAsync(string email)
        {
            using var connection = _connectionFactory.CreateConnection();

            var sql = "SELECT COUNT(1) FROM Users WHERE Email = @Email";

            var count = await connection.ExecuteScalarAsync<int>(
                sql, new { Email = email });
            return count > 0;
        }
    }
}
