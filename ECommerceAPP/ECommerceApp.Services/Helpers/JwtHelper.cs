
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using ECommerceApp.Models.Entities;

namespace ECommerceApp.Services.Helpers
{
    public class JwtHelper
    {
        private readonly string _secretKey;
        private readonly string _issuer;
        private readonly string _audience;

        // Accept config values directly
        // So Services doesn't need IConfiguration from API
        public JwtHelper(string secretKey, string issuer, string audience)
        {
            _secretKey = secretKey;
            _issuer = issuer;
            _audience = audience;
        }

        public string GenerateToken(User user)
        {
            // Claims = info stored INSIDE the token
            // Frontend can read: who is logged in, what role
            var claims = new[]
            {
                new Claim(ClaimTypes.NameIdentifier,
                          user.UserId.ToString()),
                new Claim(ClaimTypes.Email,
                          user.Email),
                new Claim(ClaimTypes.Role,
                          user.Role),
                new Claim(ClaimTypes.GivenName,
                          user.FirstName)
            };

            // Secret key used to sign the token
            // Anyone with this key can verify the token is genuine
            var key = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(_secretKey));

            var credentials = new SigningCredentials(
                key, SecurityAlgorithms.HmacSha256);

            // Build the actual token
            var token = new JwtSecurityToken(
                issuer: _issuer,
                audience: _audience,
                claims: claims,
                expires: DateTime.UtcNow.AddDays(7),
                signingCredentials: credentials);

            // Convert token object to string
            // This string is what frontend stores and sends
            return new JwtSecurityTokenHandler().WriteToken(token);
        }
    }
}
