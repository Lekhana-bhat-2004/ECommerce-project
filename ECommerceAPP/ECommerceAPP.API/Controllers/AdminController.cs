using ECommerceApp.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ECommerceApp.API.Controllers
{
    // URL: /api/admin
    // [Authorize(Roles = "Admin")] on CLASS level means:
    // EVERY method here needs Admin role
    // Regular customers get 403 Forbidden automatically
    [Authorize(Roles = "Admin")]
    [Route("api/admin")]
    [ApiController]
    public class AdminController : ControllerBase
    {
        private readonly IOrderService _orderService;
        private readonly IInventoryService _inventoryService;

        public AdminController(
            IOrderService orderService,
            IInventoryService inventoryService)
        {
            _orderService = orderService;
            _inventoryService = inventoryService;
        }

        // GET /api/admin/orders?page=1&pageSize=10
        // Admin sees ALL orders from ALL customers
        [HttpGet("orders")]
        public async Task<IActionResult> GetAllOrders(
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 10)
        {
            var orders = await _orderService
                .GetAllOrdersAsync(page, pageSize);
            return Ok(orders);
        }

        // PUT /api/admin/orders/5/status
        // Body: { "status": "Shipped" }
        // Updates the status of order 5
        [HttpPut("orders/{orderId}/status")]
        public async Task<IActionResult> UpdateOrderStatus(
            int orderId, [FromBody] UpdateStatusDto dto)
        {
            await _orderService.UpdateOrderStatusAsync(
                orderId, dto.Status);
            return Ok(new { message = "Order status updated successfully" });
        }

        // GET /api/admin/inventory/recent
        // Shows last 20 stock movements
        [HttpGet("inventory/recent")]
        public async Task<IActionResult> GetRecentInventory()
        {
            var movements = await _inventoryService
                .GetRecentMovementsAsync(20);
            return Ok(movements);
        }
    }

    // Small DTO used only by Admin controller
    // for updating order status
    public class UpdateStatusDto
    {
        public string Status { get; set; } = string.Empty;
    }
}
