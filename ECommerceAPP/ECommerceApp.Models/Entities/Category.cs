namespace ECommerceApp.Models.Entities
{
    // Mirrors the Categories table
    public class Category
    {
        public int CategoryId { get; set; }
        public string Name { get; set; } = string.Empty;
        public string? Description { get; set; }  // ? means nullable - can be NULL in DB
        public bool IsActive { get; set; } = true;
    }
}
