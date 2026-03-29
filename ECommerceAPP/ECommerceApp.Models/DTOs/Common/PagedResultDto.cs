
namespace ECommerceApp.Models.DTOs.Common
{
    // Generic class — works for ANY type T
    // The <T> means "whatever type you pass in"
    public class PagedResultDto<T>
    {
        // The actual list of items (products, orders etc.)
        public List<T> Data { get; set; } = new List<T>();

        // Total records in database (not just this page)
        public int TotalCount { get; set; }

        // Which page we're on right now
        public int Page { get; set; }

        // How many items per page (e.g. 10)
        public int PageSize { get; set; }

        // Auto-calculated — no need to set manually
        // e.g. 25 total items, 10 per page = 3 pages
        public int TotalPages => (int)Math.Ceiling(
            (double)TotalCount / PageSize);

        // Is there a next page?
        public bool HasNextPage => Page < TotalPages;

        // Is there a previous page?
        public bool HasPreviousPage => Page > 1;
    }
}