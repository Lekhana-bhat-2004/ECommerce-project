using ECommerceApp.Models.Entities;

namespace ECommerceApp.DataAccess.Interfaces
{
    // Defines WHAT operations are available for Users
    // The actual SQL is written in UserRepository.cs
    public interface IUserRepository
    {
        // Get user by their ID
        Task<User?> GetByIdAsync(int userId);

        // Get user by email (used for login)
        Task<User?> GetByEmailAsync(string email);

        // Create new user (registration)
        Task<int> CreateAsync(User user);

        // Update user details
        Task<bool> UpdateAsync(User user);

        // Check if email already exists (before registration)
        Task<bool> EmailExistsAsync(string email);
    }
}
