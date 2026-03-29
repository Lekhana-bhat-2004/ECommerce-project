namespace ECommerceApp.Models.DTOs.Order
{
    // ─────────────────────────────────────────
    // What FRONTEND SENDS when clicking
    // "Place Order" / "Checkout" button
    // ─────────────────────────────────────────
    public class PlaceOrderDto
    {
        // Where to deliver the order
        public string ShippingAddress { get; set; } = string.Empty;

        
        // "SAVE20" or null if no coupon
        public string? CouponCode { get; set; }
    }

    // ─────────────────────────────────────────
    // One product line inside an order
    // e.g. "2x T-Shirt at $19.99 = $39.98"
    // ─────────────────────────────────────────
    public class OrderItemDto
    {
        public int ProductId { get; set; }
        public string ProductName { get; set; } = string.Empty;
        public string? ProductImageUrl { get; set; }
        public int Quantity { get; set; }

        // Price AT TIME of purchase — never changes
        public decimal UnitPrice { get; set; }

        // Quantity x UnitPrice
        public decimal Subtotal { get; set; }
    }

    // ─────────────────────────────────────────
    // Full order summary WE SEND BACK
    // Shown on order confirmation + history pages
    // ─────────────────────────────────────────
    public class OrderDto
    {
        public int OrderId { get; set; }
        public DateTime OrderDate { get; set; }

        // Pending → Confirmed → Shipped → Delivered
        public string Status { get; set; } = string.Empty;

        // Pending → Paid → Refunded
        public string PaymentStatus { get; set; } = string.Empty;

        // Original total before discount
        public decimal TotalAmount { get; set; }

        // How much the coupon saved
        public decimal DiscountAmount { get; set; }

        // TotalAmount - DiscountAmount = what customer pays
        public decimal FinalAmount { get; set; }

        public string ShippingAddress { get; set; } = string.Empty;

        // Which coupon was used (null if none)
        public string? CouponCode { get; set; }

        // All products in this order
        public List<OrderItemDto> Items { get; set; } = new();

        public string UserFirstName { get; set; } = string.Empty;
        public string UserLastName { get; set; } = string.Empty;
    }
}
