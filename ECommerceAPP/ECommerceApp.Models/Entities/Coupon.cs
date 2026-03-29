namespace ECommerceApp.Models.Entities
{
    // Mirrors the Coupons table
    public class Coupon
    {
        public int CouponId { get; set; }
        public string Code { get; set; } = string.Empty;
        public string? Description { get; set; }

        // "Percentage" or "FixedAmount"
        public string DiscountType { get; set; } = string.Empty;

        public decimal DiscountValue { get; set; }
        public decimal MinimumOrderAmount { get; set; }
        public decimal? MaxDiscountAmount { get; set; }

        // NULL means unlimited usage
        public int? UsageLimit { get; set; }
        public int UsedCount { get; set; }

        public DateTime StartDate { get; set; }
        public DateTime ExpiryDate { get; set; }
        public bool IsActive { get; set; } = true;
        public DateTime CreatedAt { get; set; }

        // Helper properties - business logic lives here
        public bool IsExpired => DateTime.UtcNow > ExpiryDate;

        public bool IsUsageLimitReached =>
            UsageLimit.HasValue && UsedCount >= UsageLimit.Value;

        // Is this coupon actually usable right now?
        public bool IsValid => IsActive && !IsExpired && !IsUsageLimitReached;

        // Calculate discount for a given order amount
        // This is a METHOD using a DELEGATE-like pattern
        public decimal CalculateDiscount(decimal orderAmount)
        {
            // Coupon not valid or order below minimum
            if (!IsValid || orderAmount < MinimumOrderAmount)
                return 0;

            decimal discount = DiscountType == "Percentage"
                ? orderAmount * (DiscountValue / 100)  // e.g. 20% of $100 = $20
                : DiscountValue;                        // e.g. flat $10 off

            // Apply max discount cap if set
            if (MaxDiscountAmount.HasValue && discount > MaxDiscountAmount.Value)
                discount = MaxDiscountAmount.Value;

            return Math.Round(discount, 2);
        }
    }
}

