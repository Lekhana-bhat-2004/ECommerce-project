using ECommerceApp.DataAccess.Interfaces;
using ECommerceApp.Models.Entities;
using ECommerceApp.Services.Interfaces;

namespace ECommerceApp.Services.Implementations
{
    public class CouponService : ICouponService
    {
        private readonly ICouponRepository _couponRepo;

        public CouponService(ICouponRepository couponRepo)
        {
            _couponRepo = couponRepo;
        }

        public async Task<(bool IsValid, string Message, decimal Discount)>
            ValidateCouponAsync(string code, decimal orderAmount)
        {
            var coupon = await _couponRepo.GetByCodeAsync(code);

            // Chain of business rules - each returns clear message
            if (coupon == null)
                return (false, "Coupon code not found.", 0);

            if (!coupon.IsActive)
                return (false, "This coupon is no longer active.", 0);

            if (coupon.IsExpired)
                return (false, "This coupon has expired.", 0);

            if (coupon.IsUsageLimitReached)
                return (false, "This coupon has reached its usage limit.", 0);

            if (orderAmount < coupon.MinimumOrderAmount)
                return (false,
                    $"Minimum order amount of " +
                    $"${coupon.MinimumOrderAmount} required.", 0);

            // All checks passed - calculate discount
            // CalculateDiscount lives in the Coupon entity
            var discount = coupon.CalculateDiscount(orderAmount);

            return (true,
                $"Coupon applied! You save ${discount:F2}",
                discount);
        }

        public async Task<Coupon?> GetCouponByCodeAsync(string code)
            => await _couponRepo.GetByCodeAsync(code);

        public async Task<IEnumerable<Coupon>> GetAllCouponsAsync()
            => await _couponRepo.GetAllAsync();

        public async Task<int> CreateCouponAsync(Coupon coupon)
        {
            // BUSINESS RULE: expiry must be in future
            if (coupon.ExpiryDate <= DateTime.UtcNow)
                throw new ArgumentException(
                    "Expiry date must be in the future.");

            // BUSINESS RULE: percentage max 100
            if (coupon.DiscountType == "Percentage"
                && coupon.DiscountValue > 100)
                throw new ArgumentException(
                    "Percentage discount cannot exceed 100%.");

            return await _couponRepo.CreateAsync(coupon);
        }
    }
}
