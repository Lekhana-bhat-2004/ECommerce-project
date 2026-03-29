using Dapper;
using ECommerceApp.DataAccess.Interfaces;
using ECommerceApp.Models.Entities;

namespace ECommerceApp.DataAccess.Repositories
{
    public class AddressRepository : IAddressRepository
    {
        private readonly DbConnectionFactory _connectionFactory;

        public AddressRepository(DbConnectionFactory connectionFactory)
        {
            _connectionFactory = connectionFactory;
        }

        public async Task<IEnumerable<Address>> GetByUserIdAsync(int userId)
        {
            using var connection = _connectionFactory.CreateConnection();

            var sql = @"SELECT * FROM Addresses
                        WHERE UserId = @UserId
                        ORDER BY IsDefault DESC, AddressId ASC";
            

            return await connection.QueryAsync<Address>(
                sql, new { UserId = userId });
        }

        public async Task<Address?> GetByIdAsync(int addressId)
        {
            using var connection = _connectionFactory.CreateConnection();

            var sql = @"SELECT * FROM Addresses
                        WHERE AddressId = @AddressId";

            return await connection.QueryFirstOrDefaultAsync<Address>(
                sql, new { AddressId = addressId });
        }

        public async Task<int> CreateAsync(Address address)
        {
            using var connection = _connectionFactory.CreateConnection();

            var sql = @"
                INSERT INTO Addresses
                    (UserId, FullName, Street, City,
                     State, ZipCode, Country, IsDefault)
                VALUES
                    (@UserId, @FullName, @Street, @City,
                     @State, @ZipCode, @Country, @IsDefault);
                SELECT SCOPE_IDENTITY();";

            return await connection.ExecuteScalarAsync<int>(sql, address);
        }

        public async Task<bool> UpdateAsync(Address address)
        {
            using var connection = _connectionFactory.CreateConnection();

            var sql = @"
                UPDATE Addresses SET
                    FullName  = @FullName,
                    Street    = @Street,
                    City      = @City,
                    State     = @State,
                    ZipCode   = @ZipCode,
                    Country   = @Country
                WHERE AddressId = @AddressId
                AND UserId = @UserId";
            //    ↑ UserId check = user can only edit THEIR OWN addresses
            //    Security rule!

            var rows = await connection.ExecuteAsync(sql, address);
            return rows > 0;
        }

        public async Task<bool> DeleteAsync(int addressId)
        {
            using var connection = _connectionFactory.CreateConnection();

            var sql = @"DELETE FROM Addresses
                        WHERE AddressId = @AddressId";

            var rows = await connection.ExecuteAsync(
                sql, new { AddressId = addressId });

            // Properly checks if something was actually deleted
            return rows > 0;
        }

        public async Task<bool> SetDefaultAsync(int userId, int addressId)
        {
            using var connection = _connectionFactory.CreateConnection();

            // This needs TWO steps — use a transaction
            connection.Open();
            using var transaction = connection.BeginTransaction();

            try
            {
                // Step 1: Remove default from ALL user's addresses
                var removeDefaultSql = @"
                    UPDATE Addresses
                    SET IsDefault = 0
                    WHERE UserId = @UserId";

                await connection.ExecuteAsync(
                    removeDefaultSql,
                    new { UserId = userId },
                    transaction);

                // Step 2: Set THIS address as default
                var setDefaultSql = @"
                    UPDATE Addresses
                    SET IsDefault = 1
                    WHERE AddressId = @AddressId
                    AND UserId = @UserId";

                var rows = await connection.ExecuteAsync(
                    setDefaultSql,
                    new { AddressId = addressId, UserId = userId },
                    transaction);

                transaction.Commit();

                // rows = 0 means address didn't belong to this user
                return rows > 0;
            }
            catch
            {
                transaction.Rollback();
                throw;
            }
        }
    }
}