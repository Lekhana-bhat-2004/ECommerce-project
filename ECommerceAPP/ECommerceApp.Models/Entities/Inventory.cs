
namespace ECommerceApp.Models.Entities
{
    // Mirrors the Inventory table
    // Every stock change is recorded as a new row here
    public class Inventory
    {
        public int InventoryId { get; set; }
        public int ProductId { get; set; }

        // Positive = stock coming IN (+100)
        // Negative = stock going OUT (-3)
        public int QuantityChanged { get; set; }

        // StockAdded | OrderPlaced | OrderCancelled | Adjustment
        public string MovementType { get; set; } = string.Empty;

        // Which order caused this movement (if any)
        public int? ReferenceOrderId { get; set; }

        public string? Notes { get; set; }
        public DateTime CreatedAt { get; set; }
        public string CreatedBy { get; set; } = "System";

        // From JOIN with Products
        public string? ProductName { get; set; }
    }
}