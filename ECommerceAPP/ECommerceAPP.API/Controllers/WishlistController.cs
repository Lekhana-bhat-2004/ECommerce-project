using ECommerceApp.DataAccess.Repositories;
using ECommerceApp.Models.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using ECommerceApp.DataAccess.Interfaces;

namespace ECommerceApp.API.Controllers
{
    [Authorize]
    [Route("api/wishlist")]
    [ApiController]
    public class WishlistController : ControllerBase
    {
        private readonly IWishlistRepository _wishlistRepo;

        public WishlistController(IWishlistRepository wishlistRepo)
        {
            _wishlistRepo = wishlistRepo;
        }

        private int GetCurrentUserId()
        {
            return int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)!.Value);
        }

        [HttpGet]
        public async Task<IActionResult> GetWishlist()
        {
            var userId = GetCurrentUserId();
            var items = await _wishlistRepo.GetWishlistAsync(userId);
            return Ok(items);
        }

        [HttpPost("{productId}")]
        public async Task<IActionResult> AddToWishlist(int productId)
        {
            var userId = GetCurrentUserId();
            await _wishlistRepo.AddToWishlistAsync(userId, productId);
            return Ok(new { message = "Added to wishlist!" });
        }

        [HttpDelete("{productId}")]
        public async Task<IActionResult> RemoveFromWishlist(int productId)
        {
            var userId = GetCurrentUserId();
            await _wishlistRepo.RemoveFromWishlistAsync(userId, productId);
            return Ok(new { message = "Removed from wishlist!" });
        }

        [HttpGet("check/{productId}")]
        public async Task<IActionResult> CheckWishlist(int productId)
        {
            var userId = GetCurrentUserId();
            var isInWishlist = await _wishlistRepo.IsInWishlistAsync(userId, productId);
            return Ok(new { isInWishlist });
        }
    }
}

