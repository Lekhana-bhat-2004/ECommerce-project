using ECommerceApp.Models.Entities;

namespace ECommerceApp.Services.Interfaces
{
    public interface IAddressService
    {
        Task<IEnumerable<Address>> GetUserAddressesAsync(int userId);
        Task<int> AddAddressAsync(int userId, Address address);
        Task<bool> UpdateAddressAsync(int userId, Address address);
        Task<bool> DeleteAddressAsync(int userId, int addressId);
        Task<bool> SetDefaultAddressAsync(int userId, int addressId);
    }
}
