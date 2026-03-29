using System.Net;
using System.Text.Json;

namespace ECommerceApp.API.Middleware
{
    // This class sits in the MIDDLEWARE PIPELINE
    // Every single request passes through it
    // If ANY error happens anywhere in the app
    // this catches it and returns clean JSON
    public class ExceptionMiddleware
    {
        // _next represents the NEXT step in the pipeline
        // Think of it like a chain:
        // ExceptionMiddleware → Auth → Controller → Service → Repo
        private readonly RequestDelegate _next;

        // ILogger lets us write errors to the console/log file
        private readonly ILogger<ExceptionMiddleware> _logger;

        // Constructor — ASP.NET injects these automatically
        public ExceptionMiddleware(
            RequestDelegate next,
            ILogger<ExceptionMiddleware> logger)
        {
            _next = next;
            _logger = logger;
        }

        // This method is called for EVERY request
        public async Task InvokeAsync(HttpContext context)
        {
            try
            {
                // Try to run the next step in pipeline
                // If everything works → no problem, response sent normally
                await _next(context);
            }
            catch (Exception ex)
            {
                // Something went wrong ANYWHERE in the pipeline
                // We catch it here and handle it cleanly

                // Log the error so developer can see it
                _logger.LogError(ex, "An error occurred: {Message}", ex.Message);

                // Send clean error response to frontend
                await HandleExceptionAsync(context, ex);
            }
        }

        private static async Task HandleExceptionAsync(
            HttpContext context, Exception ex)
        {
            // Set response type to JSON
            context.Response.ContentType = "application/json";

            // Choose HTTP status code based on exception TYPE
            // This is a C# SWITCH EXPRESSION (modern C# syntax)
            context.Response.StatusCode = ex switch
            {
                // KeyNotFoundException = "thing not found" = 404
                KeyNotFoundException => (int)HttpStatusCode.NotFound,

                // UnauthorizedAccessException = "not logged in" = 401
                UnauthorizedAccessException => (int)HttpStatusCode.Unauthorized,

                // InvalidOperationException = "bad business rule" = 400
                InvalidOperationException => (int)HttpStatusCode.BadRequest,

                // ArgumentException = "bad input data" = 400
                ArgumentException => (int)HttpStatusCode.BadRequest,

                // Anything else = server error = 500
                _ => (int)HttpStatusCode.InternalServerError
            };

            // Build the error response object
            var response = new
            {
                // HTTP status number e.g. 404
                status = context.Response.StatusCode,

                // The actual error message
                // e.g. "Product not found" or "Cart is empty"
                message = ex.Message,

                // When did error happen
                timestamp = DateTime.UtcNow
            };

            // Convert to JSON and write to response
            var json = JsonSerializer.Serialize(response,
                new JsonSerializerOptions
                {
                    // camelCase for JSON
                    // e.g. "statusCode" not "StatusCode"
                    PropertyNamingPolicy = JsonNamingPolicy.CamelCase
                });

            await context.Response.WriteAsync(json);
        }
    }
}