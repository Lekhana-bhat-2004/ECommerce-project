using ECommerceApp.Models.DTOs.Auth;
using ECommerceApp.Services.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace ECommerceApp.API.Controllers
{
    // URL: /api/auth
    public class AuthController : BaseController
    {
        private readonly IAuthService _authService;

        // ASP.NET automatically gives us IAuthService
        // because we registered it in Program.cs
        public AuthController(IAuthService authService)
        {
            _authService = authService;
        }

        // POST /api/auth/register
        // Frontend sends: { firstName, lastName, email, password }
        // We return: JWT token + user info
        [HttpPost("register")]
        public async Task<IActionResult> Register(
            [FromBody] RegisterRequestDto dto)
        {
            var result = await _authService.RegisterAsync(dto);

            // 201 = Created successfully
            return StatusCode(201, result);
        }

        // POST /api/auth/login
        // Frontend sends: { email, password }
        // We return: JWT token + user info
        [HttpPost("login")]
        public async Task<IActionResult> Login(
            [FromBody] LoginRequestDto dto)
        {
            var result = await _authService.LoginAsync(dto);

            // 200 = OK, here is your token
            return Ok(result);
        }
    }
}
