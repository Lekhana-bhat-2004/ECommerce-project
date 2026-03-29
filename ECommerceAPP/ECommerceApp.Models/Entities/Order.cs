namespace ECommerceApp.Models.Entities
{
    // Mirrors the Orders table
    public class Order
    {
        public int OrderId { get; set; }
        public int UserId { get; set; }
        public DateTime OrderDate { get; set; }

        // Pending → Confirmed → Shipped → Delivered → Cancelled
        public string Status { get; set; } = "Pending";

        public decimal TotalAmount { get; set; }
        public string ShippingAddress { get; set; } = string.Empty;

        // Pending → Paid → Refunded → Failed
        public string PaymentStatus { get; set; } = "Pending";

        // Nullable - order may not have a coupon
        public int? CouponId { get; set; }
        public decimal DiscountAmount { get; set; } = 0;

        public DateTime CreatedAt { get; set; }

        // From JOIN with Users table
        public string? CustomerName { get; set; }

        // From JOIN with Coupons table
        public string? CouponCode { get; set; }

        // List of products in this order
        public List<OrderItem> Items { get; set; } = new List<OrderItem>();

        // Final amount after discount
        public decimal FinalAmount => TotalAmount - DiscountAmount;

        public string? UserFirstName { get; set; }
        public string? UserLastName { get; set; }
    }
}
