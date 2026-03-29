using ECommerceApp.DataAccess.Interfaces;
using ECommerceApp.Models.Entities;
using ECommerceApp.Services.Interfaces;

namespace ECommerceApp.Services.Implementations
{
    public class AddressService : IAddressService
    {
        private readonly IAddressRepository _addressRepo;

        public AddressService(IAddressRepository addressRepo)
        {
            _addressRepo = addressRepo;
        }

        public async Task<IEnumerable<Address>> GetUserAddressesAsync(
            int userId)
            => await _addressRepo.GetByUserIdAsync(userId);

        public async Task<int> AddAddressAsync(int userId, Address address)
        {
            // BUSINESS RULE: attach userId to address
            address.UserId = userId;

            // BUSINESS RULE: If this is user's first address,
            // make it default automatically
            var existing = await _addressRepo.GetByUserIdAsync(userId);
            if (!existing.Any())
                address.IsDefault = true;

            return await _addressRepo.CreateAsync(address);
        }

        public async Task<bool> UpdateAddressAsync(
            int userId, Address address)
        {
            // SECURITY: Make sure address belongs to this user
            var existing = await _addressRepo.GetByIdAsync(address.AddressId);

            if (existing == null || existing.UserId != userId)
                throw new UnauthorizedAccessException(
                    "You can only edit your own addresses.");

            address.UserId = userId;
            return await _addressRepo.UpdateAsync(address);
        }

        public async Task<bool> DeleteAddressAsync(
            int userId, int addressId)
        {
            // SECURITY: Verify ownership before deleting
            var existing = await _addressRepo.GetByIdAsync(addressId);

            if (existing == null || existing.UserId != userId)
                throw new UnauthorizedAccessException(
                    "You can only delete your own addresses.");

            return await _addressRepo.DeleteAsync(addressId);
        }

        public async Task<bool> SetDefaultAddressAsync(
            int userId, int addressId)
        {
            // SECURITY: Verify address belongs to user
            var existing = await _addressRepo.GetByIdAsync(addressId);

            if (existing == null || existing.UserId != userId)
                throw new UnauthorizedAccessException(
                    "Address not found or access denied.");

            return await _addressRepo.SetDefaultAsync(userId, addressId);
        }
    }
}