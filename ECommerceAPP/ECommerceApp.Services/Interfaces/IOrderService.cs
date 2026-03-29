using ECommerceApp.Models.DTOs.Order;

namespace ECommerceApp.Services.Interfaces
{
    public interface IOrderService
    {
        Task<OrderDto> PlaceOrderAsync(int userId, PlaceOrderDto dto);
        Task<List<OrderDto>> GetUserOrdersAsync(int userId);
        Task<OrderDto?> GetOrderByIdAsync(int orderId);
        Task<List<OrderDto>> GetAllOrdersAsync(int page, int pageSize);
        Task<bool> UpdateOrderStatusAsync(int orderId, string status);
    }
}
