using BCrypt.Net;
using ECommerceApp.Models.DTOs.Auth;
using ECommerceApp.DataAccess.Interfaces;
using ECommerceApp.Models.Entities;
using ECommerceApp.Services.Interfaces;
using ECommerceApp.Services.Helpers;

namespace ECommerceApp.Services.Implementations
{
    public class AuthService : IAuthService
    {
        // Dependencies injected via constructor
        private readonly IUserRepository _userRepo;
        private readonly JwtHelper _jwtHelper;

        public AuthService(IUserRepository userRepo, JwtHelper jwtHelper)
        {
            _userRepo = userRepo;
            _jwtHelper = jwtHelper;
        }

        public async Task<AuthResponseDto> RegisterAsync(RegisterRequestDto dto)
        {
            // BUSINESS RULE 1: Email must be unique
            var emailExists = await _userRepo.EmailExistsAsync(dto.Email);
            if (emailExists)
                throw new InvalidOperationException(
                    "An account with this email already exists.");

            // BUSINESS RULE 2: Hash password - NEVER store plain text
            var passwordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password);

            // Create user entity from DTO
            var user = new User
            {
                Email = dto.Email.ToLower().Trim(),
                PasswordHash = passwordHash,
                FirstName = dto.FirstName.Trim(),
                LastName = dto.LastName.Trim(),
                Role = "Customer"
            };

            // Save to database
            var userId = await _userRepo.CreateAsync(user);
            user.UserId = userId;

            // Generate JWT token
            var token = _jwtHelper.GenerateToken(user);

            return new AuthResponseDto
            {
                UserId = userId,
                Email = user.Email,
                FirstName = user.FirstName,
                LastName = user.LastName,
                Role = user.Role,
                Token = token,
                ExpiresAt = DateTime.UtcNow.AddDays(7)
            };
        }

        public async Task<AuthResponseDto> LoginAsync(LoginRequestDto dto)
        {
            // Find user by email
            var user = await _userRepo.GetByEmailAsync(
                dto.Email.ToLower().Trim());

            // BUSINESS RULE: Both checks together prevent
            // hackers from knowing WHICH part was wrong
            if (user == null ||
                !BCrypt.Net.BCrypt.Verify(dto.Password, user.PasswordHash))
                throw new UnauthorizedAccessException(
                    "Invalid email or password.");

            // BUSINESS RULE: Inactive accounts can't login
            if (!user.IsActive)
                throw new UnauthorizedAccessException(
                    "Your account has been deactivated.");

            var token = _jwtHelper.GenerateToken(user);

            return new AuthResponseDto
            {
                UserId = user.UserId,
                Email = user.Email,
                FirstName = user.FirstName,
                LastName = user.LastName,
                Role = user.Role,
                Token = token,
                ExpiresAt = DateTime.UtcNow.AddDays(7)
            };
        }
    }
}
