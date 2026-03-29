namespace ECommerceApp.Models.Entities
{
    // Mirrors the OrderItems table
    public class OrderItem
    {
        public int OrderItemId { get; set; }
        public int OrderId { get; set; }
        public int ProductId { get; set; }
        public int Quantity { get; set; }

        // Price AT THE TIME of purchase
        // Important! Product price might change later
        // We snapshot the price when order is placed
        public decimal UnitPrice { get; set; }

        // Computed column - matches SQL computed column
        public decimal Subtotal { get; set; }

        // From JOIN with Products
        public string? ProductName { get; set; }
        public string? ProductImageUrl { get; set; }
    }
}
