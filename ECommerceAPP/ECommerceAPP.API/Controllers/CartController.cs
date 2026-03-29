using ECommerceApp.Models.DTOs.Cart;
using ECommerceApp.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ECommerceApp.API.Controllers
{
    // URL: /api/cart
    // [Authorize] on the CLASS means ALL methods need login
    // No guest cart — must be logged in
    [Authorize]
    public class CartController : BaseController
    {
        private readonly ICartService _cartService;

        public CartController(ICartService cartService)
        {
            _cartService = cartService;
        }

        // GET /api/cart
        // Returns current user's cart with all items
        [HttpGet]
        public async Task<IActionResult> GetCart()
        {
            // GetCurrentUserId() reads UserId from JWT token
            // So we know WHOSE cart to return
            var userId = GetCurrentUserId();
            var cart = await _cartService.GetCartAsync(userId);
            return Ok(cart);
        }

        // POST /api/cart/items
        // Body: { "productId": 1, "quantity": 2 }
        // Adds a product to the logged-in user's cart
        [HttpPost("items")]
        public async Task<IActionResult> AddToCart(
            [FromBody] AddToCartDto dto)
        {
            var userId = GetCurrentUserId();
            await _cartService.AddToCartAsync(userId, dto);
            return Ok(new { message = "Item added to cart successfully" });
        }

        // PUT /api/cart/items/5
        // Body: { "quantity": 3 }
        // Updates quantity of cart item with ID 5
        [HttpPut("items/{cartItemId}")]
        public async Task<IActionResult> UpdateCartItem(
            int cartItemId, [FromBody] UpdateCartItemDto dto)
        {
            var userId = GetCurrentUserId();
            await _cartService.UpdateCartItemAsync(userId, cartItemId, dto);
            return Ok(new { message = "Cart item updated successfully" });
        }

        // DELETE /api/cart/items/5
        // Removes item with ID 5 from cart
        [HttpDelete("items/{cartItemId}")]
        public async Task<IActionResult> RemoveFromCart(int cartItemId)
        {
            var userId = GetCurrentUserId();
            await _cartService.RemoveFromCartAsync(userId, cartItemId);
            return Ok(new { message = "Item removed from cart" });
        }

        // DELETE /api/cart
        // Clears ALL items from cart
        [HttpDelete]
        public async Task<IActionResult> ClearCart()
        {
            var userId = GetCurrentUserId();
            await _cartService.ClearCartAsync(userId);
            return Ok(new { message = "Cart cleared successfully" });
        }
    }
}
