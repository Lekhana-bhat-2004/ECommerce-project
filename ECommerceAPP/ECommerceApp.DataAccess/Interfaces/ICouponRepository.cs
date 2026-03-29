using ECommerceApp.Models.Entities;

namespace ECommerceApp.DataAccess.Interfaces
{
    public interface ICouponRepository
    {
        // Find coupon by its code (e.g. "SAVE20")
        Task<Coupon?> GetByCodeAsync(string code);

        Task<Coupon?> GetByIdAsync(int couponId);

        // Get all coupons (admin)
        Task<IEnumerable<Coupon>> GetAllAsync();

        // Admin: create new coupon
        Task<int> CreateAsync(Coupon coupon);

        // After coupon is used, increment UsedCount
        Task<bool> IncrementUsageAsync(int couponId);

        Task<bool> UpdateAsync(Coupon coupon);
    }
}

