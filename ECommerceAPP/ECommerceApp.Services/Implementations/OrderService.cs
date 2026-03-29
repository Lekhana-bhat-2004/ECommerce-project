using ECommerceApp.Models.DTOs.Order;
using ECommerceApp.DataAccess.Interfaces;
using ECommerceApp.Models.Entities;
using ECommerceApp.Services.Interfaces;

namespace ECommerceApp.Services.Implementations
{
    public class OrderService : IOrderService
    {
        private readonly IOrderRepository _orderRepo;
        private readonly ICartRepository _cartRepo;
        private readonly IProductRepository _productRepo;
        private readonly ICouponService _couponService;
        private readonly ICouponRepository _couponRepo;

        public OrderService(
            IOrderRepository orderRepo,
            ICartRepository cartRepo,
            IProductRepository productRepo,
            ICouponService couponService,
            ICouponRepository couponRepo)
        {
            _orderRepo = orderRepo;
            _cartRepo = cartRepo;
            _productRepo = productRepo;
            _couponService = couponService;
            _couponRepo = couponRepo;
        }

        public async Task<OrderDto> PlaceOrderAsync(
            int userId, PlaceOrderDto dto)
        {
            // Step 1: Get user's cart
            var cart = await _cartRepo.GetCartByUserIdAsync(userId);

            // BUSINESS RULE: Can't place empty order
            if (cart == null || !cart.Items.Any())
                throw new InvalidOperationException(
                    "Your cart is empty.");

            // Step 2: Calculate total
            var totalAmount = cart.TotalAmount;

            // Step 3: Apply coupon if provided
            decimal discountAmount = 0;
            int? couponId = null;
            string? couponCode = null;

            if (!string.IsNullOrWhiteSpace(dto.CouponCode))
            {
                var (isValid, message, discount) =
                    await _couponService.ValidateCouponAsync(
                        dto.CouponCode, totalAmount);

                if (!isValid)
                    throw new InvalidOperationException(message);

                discountAmount = discount;
                var coupon = await _couponRepo
                    .GetByCodeAsync(dto.CouponCode);
                couponId = coupon?.CouponId;
                couponCode = coupon?.Code;

                // Increment coupon usage count
                if (couponId.HasValue)
                    await _couponRepo.IncrementUsageAsync(couponId.Value);
            }

            // Step 4: Build order items from cart
            // LINQ to transform cart items → order items
            var orderItems = cart.Items.Select(item => new OrderItem
            {
                ProductId = item.ProductId,
                Quantity = item.Quantity,
                UnitPrice = item.UnitPrice  // snapshot price!
            }).ToList();

            // Step 5: Create order object
            var order = new Order
            {
                UserId = userId,
                TotalAmount = totalAmount,
                DiscountAmount = discountAmount,
                ShippingAddress = dto.ShippingAddress,
                CouponId = couponId
            };

            // Step 6: Save order (repository handles transaction)
            var orderId = await _orderRepo.CreateOrderAsync(
                order, orderItems);

            // Step 7: Clear the cart
            await _cartRepo.ClearCartAsync(cart.CartId);

            // Step 8: Return order summary
            return new OrderDto
            {
                OrderId = orderId,
                OrderDate = DateTime.UtcNow,
                Status = "Pending",
                PaymentStatus = "Pending",
                TotalAmount = totalAmount,
                DiscountAmount = discountAmount,
                FinalAmount = totalAmount - discountAmount,
                ShippingAddress = dto.ShippingAddress,
                CouponCode = couponCode,
                Items = orderItems.Select(i => new OrderItemDto
                {
                    ProductId = i.ProductId,
                    Quantity = i.Quantity,
                    UnitPrice = i.UnitPrice,
                    Subtotal = i.Quantity * i.UnitPrice
                }).ToList()
            };
        }

        public async Task<List<OrderDto>> GetUserOrdersAsync(int userId)
        {
            var orders = await _orderRepo.GetByUserIdAsync(userId);

            // LINQ to transform list of orders → list of DTOs
            return orders.Select(o => new OrderDto
            {
                OrderId = o.OrderId,
                OrderDate = o.OrderDate,
                Status = o.Status,
                PaymentStatus = o.PaymentStatus,
                TotalAmount = o.TotalAmount,
                DiscountAmount = o.DiscountAmount,
                FinalAmount = o.FinalAmount,
                ShippingAddress = o.ShippingAddress,
                CouponCode = o.CouponCode
            }).ToList();
        }

        public async Task<OrderDto?> GetOrderByIdAsync(int orderId)
        {
            var order = await _orderRepo.GetByIdAsync(orderId);
            if (order == null) return null;

            return new OrderDto
            {
                OrderId = order.OrderId,
                OrderDate = order.OrderDate,
                Status = order.Status,
                PaymentStatus = order.PaymentStatus,
                TotalAmount = order.TotalAmount,
                DiscountAmount = order.DiscountAmount,
                FinalAmount = order.FinalAmount,
                ShippingAddress = order.ShippingAddress,
                CouponCode = order.CouponCode,
                Items = order.Items.Select(i => new OrderItemDto
                {
                    ProductId = i.ProductId,
                    ProductName = i.ProductName ?? string.Empty,
                    ProductImageUrl = i.ProductImageUrl,
                    Quantity = i.Quantity,
                    UnitPrice = i.UnitPrice,
                    Subtotal = i.Subtotal
                }).ToList()
            };
        }

        public async Task<bool> UpdateOrderStatusAsync(
            int orderId, string status)
        {
            // BUSINESS RULE: Only valid statuses allowed
            var validStatuses = new[]
            {
                "Pending", "Confirmed",
                "Shipped", "Delivered", "Cancelled"
            };

            if (!validStatuses.Contains(status))
                throw new ArgumentException(
                    $"Invalid status. Valid values: " +
                    string.Join(", ", validStatuses));

            return await _orderRepo.UpdateStatusAsync(orderId, status);
        }

        public async Task<List<OrderDto>> GetAllOrdersAsync(
    int page, int pageSize)
        {
            // Get all orders from repository
            var orders = await _orderRepo.GetAllAsync(page, pageSize);

            // Transform each order entity to OrderDto using LINQ
            return orders.Select(o => new OrderDto
            {
                OrderId = o.OrderId,
                OrderDate = o.OrderDate,
                Status = o.Status,
                PaymentStatus = o.PaymentStatus,
                TotalAmount = o.TotalAmount,
                DiscountAmount = o.DiscountAmount,
                FinalAmount = o.FinalAmount,
                ShippingAddress = o.ShippingAddress,
                CouponCode = o.CouponCode,
                UserFirstName = o.UserFirstName ?? string.Empty,  // ← ADD
                UserLastName = o.UserLastName ?? string.Empty      // ← ADD
            }).ToList();
        }
    }
}
