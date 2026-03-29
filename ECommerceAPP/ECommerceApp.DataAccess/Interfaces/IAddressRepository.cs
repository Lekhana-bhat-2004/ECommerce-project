using ECommerceApp.Models.Entities;

namespace ECommerceApp.DataAccess.Interfaces
{
    public interface IAddressRepository
    {
        // Get all addresses for a user
        Task<IEnumerable<Address>> GetByUserIdAsync(int userId);

        // Get one specific address
        Task<Address?> GetByIdAsync(int addressId);

        // Add new address
        Task<int> CreateAsync(Address address);

        // Update existing address
        Task<bool> UpdateAsync(Address address);

        // Delete address
        Task<bool> DeleteAsync(int addressId);

        // Set one address as default
        // First removes default from all others,
        // then sets this one as default
        Task<bool> SetDefaultAsync(int userId, int addressId);
    }
}