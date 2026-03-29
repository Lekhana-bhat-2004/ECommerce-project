namespace ECommerceApp.Models.Entities
{
    // Mirrors the Products table
    public class Product
    {
        public int ProductId { get; set; }

        // Foreign Key - links to Categories table
        public int CategoryId { get; set; }

        public string Name { get; set; } = string.Empty;
        public string? Description { get; set; }
        public decimal Price { get; set; }
        public int StockQuantity { get; set; }
        public string? ImageUrl { get; set; }
        public bool IsActive { get; set; } = true;
        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }

        // Extra property - when we JOIN with Categories table
        // Dapper will fill this from the JOIN result
        // Not a column in Products table itself
        public string? CategoryName { get; set; }

        // Helper property - tells us if product can be purchased
        public bool InStock => StockQuantity > 0;
    }
}