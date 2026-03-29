using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace ECommerceApp.API.Controllers
{
    // [ApiController] tells ASP.NET this is an API controller
    // Enables automatic JSON responses
    // Enables automatic model validation

    // [Route("api/[controller]")] sets the URL pattern
    // AuthController    → /api/auth
    // ProductsController → /api/products
    // CartController    → /api/cart
    [ApiController]
    [Route("api/[controller]")]
    public class BaseController : ControllerBase
    {
        // Reads the logged-in user's ID from their JWT token
        // Every protected endpoint uses this to know WHO is calling
        protected int GetCurrentUserId()
        {
            var userIdClaim = User.FindFirst(
                ClaimTypes.NameIdentifier)?.Value;

            if (int.TryParse(userIdClaim, out int userId))
                return userId;

            throw new UnauthorizedAccessException(
                "Invalid token. Please login again.");
        }

        // Reads the logged-in user's role from JWT token
        // Returns "Customer" or "Admin"
        protected string GetCurrentUserRole()
        {
            return User.FindFirst(ClaimTypes.Role)?.Value
                ?? "Customer";
        }
    }
}
