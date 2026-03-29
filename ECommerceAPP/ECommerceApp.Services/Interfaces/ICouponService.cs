using ECommerceApp.Models.Entities;

namespace ECommerceApp.Services.Interfaces
{
    public interface ICouponService
    {
        // Validate coupon and return discount amount
        Task<(bool IsValid, string Message, decimal Discount)>
            ValidateCouponAsync(string code, decimal orderAmount);

        Task<Coupon?> GetCouponByCodeAsync(string code);
        Task<IEnumerable<Coupon>> GetAllCouponsAsync();
        Task<int> CreateCouponAsync(Coupon coupon);
    }
}