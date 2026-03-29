namespace ECommerceApp.Models.Entities
{
    // Mirrors the Cart table
    // Remember: one user = one cart
    public class Cart
    {
        public int CartId { get; set; }

        // Foreign Key - which user owns this cart
        public int UserId { get; set; }

        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }

        // This is NOT in the DB - it's a LIST of items in the cart
        // We fill this separately by querying CartItems table
        // Think of it like: Cart is the basket, CartItems are the products inside
        public List<CartItem> Items { get; set; } = new List<CartItem>();

        // Helper - calculates total price of everything in cart
        public decimal TotalAmount => Items.Sum(item => item.Subtotal);

        // Helper - total number of items in cart
        public int TotalItems => Items.Sum(item => item.Quantity);
    }
}
