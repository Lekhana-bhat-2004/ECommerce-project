namespace ECommerceApp.Models.DTOs.Auth
{
    // ─────────────────────────────────────────
    // What the FRONTEND SENDS when registering
    // e.g. { "firstName": "John", "email": "..." }
    // ─────────────────────────────────────────
    public class RegisterRequestDto
    {
        public string FirstName { get; set; } = string.Empty;
        public string LastName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
    }

    // ─────────────────────────────────────────
    // What the FRONTEND SENDS when logging in
    // e.g. { "email": "john@email.com", "password": "..." }
    // ─────────────────────────────────────────
    public class LoginRequestDto
    {
        public string Email { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
    }

    // ─────────────────────────────────────────
    // What WE SEND BACK after successful login
    // Frontend stores this token and uses it
    // for all future requests
    // ─────────────────────────────────────────
    public class AuthResponseDto
    {
        public int UserId { get; set; }
        public string Email { get; set; } = string.Empty;
        public string FirstName { get; set; } = string.Empty;
        public string LastName { get; set; } = string.Empty;

        // "Customer" or "Admin"
        public string Role { get; set; } = string.Empty;

        // The JWT token — frontend sends this with every request
        // so the API knows WHO is making the request
        public string Token { get; set; } = string.Empty;

        // When does the token expire?
        public DateTime ExpiresAt { get; set; }
    }
}
