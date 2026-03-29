namespace ECommerceApp.Models.Entities
{
    // Mirrors the Addresses table
    public class Address
    {
        public int AddressId { get; set; }

        // Foreign Key - which user owns this address
        public int UserId { get; set; }

        public string FullName { get; set; } = string.Empty;
        public string Street { get; set; } = string.Empty;
        public string City { get; set; } = string.Empty;
        public string State { get; set; } = string.Empty;
        public string ZipCode { get; set; } = string.Empty;
        public string Country { get; set; } = "US";

        // If true, this is the user's main delivery address
        public bool IsDefault { get; set; } = false;
    }
}
