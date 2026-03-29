namespace ECommerceApp.Models.DTOs.Cart
{
    // ─────────────────────────────────────────
    // What FRONTEND SENDS when clicking
    // "Add to Cart" button
    // ─────────────────────────────────────────
    public class AddToCartDto
    {
        public int ProductId { get; set; }

        // Default 1 — user adds 1 item at a time usually
        public int Quantity { get; set; } = 1;
    }

    // ─────────────────────────────────────────
    // What FRONTEND SENDS when changing
    // quantity in cart (e.g. 1 → 3)
    // ─────────────────────────────────────────
    public class UpdateCartItemDto
    {
        public int Quantity { get; set; }
    }

    // ─────────────────────────────────────────
    // One product line inside a cart
    // e.g. "3x Headphones at $79.99 = $239.97"
    // ─────────────────────────────────────────
    public class CartItemDto
    {
        public int CartItemId { get; set; }
        public int ProductId { get; set; }
        public string ProductName { get; set; } = string.Empty;
        public string? ProductImageUrl { get; set; }
        public int Quantity { get; set; }

        // Price per single item
        public decimal UnitPrice { get; set; }

        // Quantity x UnitPrice
        public decimal Subtotal { get; set; }
    }

    // ─────────────────────────────────────────
    // The full cart WE SEND BACK to frontend
    // Contains all items + totals
    // ─────────────────────────────────────────
    public class CartDto
    {
        public int CartId { get; set; }
        public List<CartItemDto> Items { get; set; } = new();

        // Sum of all item subtotals
        public decimal TotalAmount { get; set; }

        // Total number of items in cart
        public int TotalItems { get; set; }
    }
}
