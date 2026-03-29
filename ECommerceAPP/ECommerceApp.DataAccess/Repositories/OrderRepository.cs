using Dapper;
using ECommerceApp.DataAccess.Interfaces;
using ECommerceApp.Models.Entities;
using System.Data;

namespace ECommerceApp.DataAccess.Repositories
{
    public class OrderRepository : IOrderRepository
    {
        private readonly DbConnectionFactory _connectionFactory;

        public OrderRepository(DbConnectionFactory connectionFactory)
        {
            _connectionFactory = connectionFactory;
        }

        public async Task<int> CreateOrderAsync(
            Order order, List<OrderItem> items)
        {
            using var connection = _connectionFactory.CreateConnection();

            // Open connection manually for transaction
            connection.Open();

            // TRANSACTION: all steps succeed or ALL roll back
            // If any step fails, the entire order is cancelled
            using var transaction = connection.BeginTransaction();

            try
            {
                // Step 1: Insert the order
                var orderSql = @"
                    INSERT INTO Orders
                        (UserId, TotalAmount, ShippingAddress,
                         CouponId, DiscountAmount)
                    VALUES
                        (@UserId, @TotalAmount, @ShippingAddress,
                         @CouponId, @DiscountAmount);
                    SELECT SCOPE_IDENTITY();";

                var orderId = await connection.ExecuteScalarAsync<int>(
                    orderSql, order, transaction);

                // Step 2: Insert each order item
                foreach (var item in items)
                {
                    item.OrderId = orderId;

                    // Insert this item into OrderItems table
                    var itemSql = @"
    INSERT INTO OrderItems
        (OrderId, ProductId, Quantity, UnitPrice)
    VALUES
        (@OrderId, @ProductId, @Quantity, @UnitPrice)";

                    await connection.ExecuteAsync(itemSql, new
                    {
                        OrderId = item.OrderId,
                        ProductId = item.ProductId,
                        Quantity = item.Quantity,
                        UnitPrice = item.UnitPrice
                    }, transaction);

                    // ===== ADD THIS STOCK VALIDATION =====
                    // Check CURRENT stock inside transaction
                    // This prevents overselling race condition
                    var stockCheckSql = @"
        SELECT StockQuantity
        FROM Products
        WHERE ProductId = @ProductId";

                    var currentStock = await connection.ExecuteScalarAsync<int>(
                        stockCheckSql,
                        new { item.ProductId },
                        transaction);

                    if (currentStock < item.Quantity)
                    {
                        // Not enough stock — rollback everything!
                        transaction.Rollback();
                        throw new InvalidOperationException(
                            $"Sorry, only {currentStock} units available " +
                            $"for product ID {item.ProductId}. " +
                            $"Please update your cart.");
                    }
                    // ===== END STOCK VALIDATION =====

                    // Step 3: Reduce stock for each product
                    var stockSql = @"
    UPDATE Products
    SET StockQuantity = StockQuantity - @Quantity,
        UpdatedAt     = GETUTCDATE()
    WHERE ProductId       = @ProductId
    AND   StockQuantity  >= @Quantity";

                    var rowsUpdated = await connection.ExecuteAsync(
                        stockSql,
                        new { item.ProductId, item.Quantity },
                        transaction);

                    // 0 rows updated means stock was insufficient
                    // at the exact moment of update
                    if (rowsUpdated == 0)
                    {
                        transaction.Rollback();
                        throw new InvalidOperationException(
                            $"Product ID {item.ProductId} just went " +
                            $"out of stock. Please update your cart.");
                    }

                    // Step 4: Record inventory movement
                    var inventorySql = @"
                        INSERT INTO Inventory
                            (ProductId, QuantityChanged,
                             MovementType, ReferenceOrderId,
                             Notes, CreatedBy)
                        VALUES
                            (@ProductId, @QuantityChanged,
                             'OrderPlaced', @OrderId,
                             @Notes, 'System')";

                    await connection.ExecuteAsync(inventorySql, new
                    {
                        item.ProductId,
                        QuantityChanged = -item.Quantity, // negative = stock OUT
                        OrderId = orderId,
                        Notes = $"Order #{orderId} placed"
                    }, transaction);
                }

                // Everything succeeded - COMMIT!
                transaction.Commit();
                return orderId;
            }
            catch
            {
                // Something failed - ROLLBACK everything
                transaction.Rollback();
                throw; // re-throw so service layer knows it failed
            }
        }

        public async Task<IEnumerable<Order>> GetByUserIdAsync(int userId)
        {
            using var connection = _connectionFactory.CreateConnection();

            var sql = @"
                SELECT
                    o.*,
                    c.Code AS CouponCode
                FROM Orders o
                LEFT JOIN Coupons c ON o.CouponId = c.CouponId
                WHERE o.UserId = @UserId
                ORDER BY o.CreatedAt DESC";

            return await connection.QueryAsync<Order>(
                sql, new { UserId = userId });
        }

        public async Task<Order?> GetByIdAsync(int orderId)
        {
            using var connection = _connectionFactory.CreateConnection();

            // Get order
            var orderSql = @"
                SELECT o.*, c.Code AS CouponCode
                FROM Orders o
                LEFT JOIN Coupons c ON o.CouponId = c.CouponId
                WHERE o.OrderId = @OrderId";

            var order = await connection.QueryFirstOrDefaultAsync<Order>(
                orderSql, new { OrderId = orderId });

            if (order == null) return null;

            // Get order items with product info
            var itemsSql = @"
                SELECT
                    oi.*,
                    p.Name     AS ProductName,
                    p.ImageUrl AS ProductImageUrl
                FROM OrderItems oi
                INNER JOIN Products p ON oi.ProductId = p.ProductId
                WHERE oi.OrderId = @OrderId";

            var items = await connection.QueryAsync<OrderItem>(
                itemsSql, new { OrderId = orderId });

            order.Items = items.ToList();
            return order;
        }

        public async Task<bool> UpdateStatusAsync(int orderId, string status)
        {
            using var connection = _connectionFactory.CreateConnection();

            var sql = @"UPDATE Orders
                        SET Status = @Status
                        WHERE OrderId = @OrderId";

            var rows = await connection.ExecuteAsync(sql, new
            {
                OrderId = orderId,
                Status = status
            });
            return rows > 0;
        }

        public async Task<IEnumerable<Order>> GetAllAsync(int page, int pageSize)
        {
            using var connection = _connectionFactory.CreateConnection();

            var sql = @"
    SELECT
        o.*,
        u.FirstName AS UserFirstName,
        u.LastName AS UserLastName,
        c.Code AS CouponCode
    FROM Orders o
    INNER JOIN Users u ON o.UserId = u.UserId
    LEFT JOIN Coupons c ON o.CouponId = c.CouponId
    ORDER BY o.CreatedAt DESC
    OFFSET @Offset ROWS FETCH NEXT @PageSize ROWS ONLY";

            return await connection.QueryAsync<Order>(sql, new
            {
                Offset = (page - 1) * pageSize,
                PageSize = pageSize
            });
        }

        public async Task<int> GetTotalCountAsync()
        {
            using var connection = _connectionFactory.CreateConnection();
            return await connection.ExecuteScalarAsync<int>(
                "SELECT COUNT(*) FROM Orders");
        }
    }
}
