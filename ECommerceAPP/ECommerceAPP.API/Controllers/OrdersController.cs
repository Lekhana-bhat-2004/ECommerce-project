using ECommerceApp.Models.DTOs.Order;
using ECommerceApp.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ECommerceApp.API.Controllers
{
    // URL: /api/orders
    // All order endpoints need login
    [Authorize]
    public class OrdersController : BaseController
    {
        private readonly IOrderService _orderService;

        public OrdersController(IOrderService orderService)
        {
            _orderService = orderService;
        }

        // POST /api/orders
        // Body: { "shippingAddress": "123 Main St", "couponCode": "SAVE20" }
        // Places a new order from current user's cart
        [HttpPost]
        public async Task<IActionResult> PlaceOrder(
            [FromBody] PlaceOrderDto dto)
        {
            var userId = GetCurrentUserId();
            var order = await _orderService.PlaceOrderAsync(userId, dto);

            // 201 = Created — new order was created
            return StatusCode(201, order);
        }

        // GET /api/orders
        // Returns ALL orders belonging to current user
        [HttpGet]
        public async Task<IActionResult> GetMyOrders()
        {
            var userId = GetCurrentUserId();
            var orders = await _orderService.GetUserOrdersAsync(userId);
            return Ok(orders);
        }

        // GET /api/orders/5
        // Returns details of order with ID 5
        [HttpGet("{id}")]
        public async Task<IActionResult> GetOrder(int id)
        {
            var order = await _orderService.GetOrderByIdAsync(id);

            if (order == null)
                return NotFound(new
                {
                    message = $"Order with ID {id} not found"
                });

            return Ok(order);
        }

        // PUT /api/orders/5/cancel
        [HttpPut("{orderId}/cancel")]
        public async Task<IActionResult> CancelOrder(int orderId)
        {
            var userId = GetCurrentUserId();
            var order = await _orderService.GetOrderByIdAsync(orderId);

            if (order == null)
                return NotFound(new { message = "Order not found!" });

            if (order.Status != "Pending")
                return BadRequest(new { message = "Only pending orders can be cancelled!" });

            await _orderService.UpdateOrderStatusAsync(orderId, "Cancelled");
            return Ok(new { message = "Order cancelled successfully!" });
        }
    }
}
