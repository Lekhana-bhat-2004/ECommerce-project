namespace ECommerceApp.Models.Entities
{
    // Mirrors the CartItems table
    // Each row = one product inside a cart
    public class CartItem
    {
        public int CartItemId { get; set; }
        public int CartId { get; set; }
        public int ProductId { get; set; }
        public int Quantity { get; set; }
        public DateTime AddedAt { get; set; }

        // From JOIN with Products table
        public string? ProductName { get; set; }
        public decimal UnitPrice { get; set; }
        public string? ProductImageUrl { get; set; }

        // Computed: Quantity x Price
        // Same as the computed column in SQL
        public decimal Subtotal => Quantity * UnitPrice;
    }
}