using ECommerceApp.Models.Entities;

namespace ECommerceApp.DataAccess.Interfaces
{
    public interface IOrderRepository
    {
        // Get all orders for one customer
        Task<IEnumerable<Order>> GetByUserIdAsync(int userId);

        // Get single order with all its items
        Task<Order?> GetByIdAsync(int orderId);

        // Place a new order (uses SQL transaction internally)
        Task<int> CreateOrderAsync(Order order, List<OrderItem> items);

        // Admin: update order status
        Task<bool> UpdateStatusAsync(int orderId, string status);

        // Admin: get all orders with pagination
        Task<IEnumerable<Order>> GetAllAsync(int page, int pageSize);

        Task<int> GetTotalCountAsync();
    }
}
