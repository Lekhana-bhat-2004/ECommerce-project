namespace ECommerceApp.Models.Entities
{
    // This class mirrors the Users table in SQL Server
    // Every property matches a column in the table
    public class User
    {
        public int UserId { get; set; }
        public string Email { get; set; } = string.Empty;

        // We NEVER store actual password - only the hashed version
        public string PasswordHash { get; set; } = string.Empty;

        public string FirstName { get; set; } = string.Empty;
        public string LastName { get; set; } = string.Empty;

        // Either "Customer" or "Admin"
        public string Role { get; set; } = "Customer";

        public bool IsActive { get; set; } = true;
        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }

        // This is a HELPER property - not in the database
        // It combines FirstName + LastName for convenience
        // "NotMapped" concept - Dapper ignores extra properties
        public string FullName => $"{FirstName} {LastName}";
    }
}