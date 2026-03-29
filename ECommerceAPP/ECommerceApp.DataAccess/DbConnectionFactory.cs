using Microsoft.Data.SqlClient;
using System.Data;

namespace ECommerceApp.DataAccess
{
    // This class has ONE job: create a database connection
    // Every repository gets this injected via DI
    // We use IDbConnection interface so we could swap
    // databases in future without changing repositories
    public class DbConnectionFactory
    {
        private readonly string _connectionString;

        public DbConnectionFactory(string connectionString)
        {
            _connectionString = connectionString;
        }

        // Creates and returns a new SQL connection
        // Each repository calls this to get a fresh connection
        public IDbConnection CreateConnection()
        {
            return new SqlConnection(_connectionString);
        }
    }
}
