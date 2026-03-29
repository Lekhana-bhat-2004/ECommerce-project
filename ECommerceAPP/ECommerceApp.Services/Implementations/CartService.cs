using ECommerceApp.Models.DTOs.Cart;
using ECommerceApp.DataAccess.Interfaces;
using ECommerceApp.Services.Interfaces;

namespace ECommerceApp.Services.Implementations
{
    public class CartService : ICartService
    {
        private readonly ICartRepository _cartRepo;
        private readonly IProductRepository _productRepo;

        public CartService(
            ICartRepository cartRepo,
            IProductRepository productRepo)
        {
            _cartRepo = cartRepo;
            _productRepo = productRepo;
        }

        public async Task<CartDto> GetCartAsync(int userId)
        {
            var cart = await _cartRepo.GetCartByUserIdAsync(userId);

            // If user has no cart yet, return empty cart
            if (cart == null)
                return new CartDto { Items = new(), TotalAmount = 0 };

            // Map entity → DTO using LINQ Select (Lambda)
            var cartDto = new CartDto
            {
                CartId = cart.CartId,
                Items = cart.Items.Select(i => new CartItemDto
                {
                    CartItemId = i.CartItemId,
                    ProductId = i.ProductId,
                    ProductName = i.ProductName ?? string.Empty,
                    ProductImageUrl = i.ProductImageUrl,
                    Quantity = i.Quantity,
                    UnitPrice = i.UnitPrice,
                    Subtotal = i.Subtotal
                }).ToList(),
                TotalAmount = cart.TotalAmount,
                TotalItems = cart.TotalItems
            };

            return cartDto;
        }

        public async Task<bool> AddToCartAsync(int userId, AddToCartDto dto)
        {
            // BUSINESS RULE: Check product exists & is in stock
            var product = await _productRepo.GetByIdAsync(dto.ProductId);

            if (product == null)
                throw new KeyNotFoundException("Product not found.");

            if (!product.InStock)
                throw new InvalidOperationException(
                    "This product is out of stock.");

            // BUSINESS RULE: Can't add more than available stock
            if (dto.Quantity > product.StockQuantity)
                throw new InvalidOperationException(
                    $"Only {product.StockQuantity} items available.");

            // Get or create cart for this user
            var cart = await _cartRepo.GetCartByUserIdAsync(userId);
            int cartId;

            if (cart == null)
                cartId = await _cartRepo.CreateCartAsync(userId);
            else
                cartId = cart.CartId;

            return await _cartRepo.AddItemAsync(
                cartId, dto.ProductId, dto.Quantity);
        }

        public async Task<bool> UpdateCartItemAsync(
            int userId, int cartItemId, UpdateCartItemDto dto)
        {
            // BUSINESS RULE: Quantity must be at least 1
            if (dto.Quantity < 1)
                throw new ArgumentException(
                    "Quantity must be at least 1.");

            return await _cartRepo.UpdateItemQuantityAsync(
                cartItemId, dto.Quantity);
        }

        public async Task<bool> RemoveFromCartAsync(
            int userId, int cartItemId)
            => await _cartRepo.RemoveItemAsync(cartItemId);

        public async Task<bool> ClearCartAsync(int userId)
        {
            var cart = await _cartRepo.GetCartByUserIdAsync(userId);
            if (cart == null) return true;
            return await _cartRepo.ClearCartAsync(cart.CartId);
        }
    }
}
