namespace ECommerceApp.Models.DTOs.Product
{
    // ─────────────────────────────────────────
    // What WE SEND to frontend when they
    // ask for product list or single product
    // Notice: no internal DB fields exposed
    // ─────────────────────────────────────────
    public class ProductDto
    {
        public int ProductId { get; set; }
        public string Name { get; set; } = string.Empty;
        public string? Description { get; set; }
        public decimal Price { get; set; }
        public int StockQuantity { get; set; }
        public string? ImageUrl { get; set; }
        public int CategoryId { get; set; }
        public string? CategoryName { get; set; }

        // Helper: is product available to buy?
        public bool InStock { get; set; }
    }

    // ─────────────────────────────────────────
    // What ADMIN SENDS to create a new product
    // ─────────────────────────────────────────
    public class CreateProductDto
    {
        public string Name { get; set; } = string.Empty;
        public string? Description { get; set; }
        public decimal Price { get; set; }
        public int StockQuantity { get; set; }
        public int CategoryId { get; set; }
        public string? ImageUrl { get; set; }
    }

    // ─────────────────────────────────────────
    // What ADMIN SENDS to update a product
    // Same fields as Create but used for editing
    // ─────────────────────────────────────────
    public class UpdateProductDto
    {
        public string Name { get; set; } = string.Empty;
        public string? Description { get; set; }
        public decimal Price { get; set; }
        public int StockQuantity { get; set; }
        public int CategoryId { get; set; }
        public string? ImageUrl { get; set; }
    }
}