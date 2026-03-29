using Dapper;
using ECommerceApp.DataAccess.Interfaces;
using ECommerceApp.Models.Entities;

namespace ECommerceApp.DataAccess.Repositories
{
    public class CouponRepository : ICouponRepository
    {
        private readonly DbConnectionFactory _connectionFactory;

        public CouponRepository(DbConnectionFactory connectionFactory)
        {
            _connectionFactory = connectionFactory;
        }

        public async Task<Coupon?> GetByCodeAsync(string code)
        {
            using var connection = _connectionFactory.CreateConnection();

            // UPPER() makes search case-insensitive
            // "save20" and "SAVE20" both work
            var sql = @"SELECT * FROM Coupons
                        WHERE UPPER(Code) = UPPER(@Code)
                        AND IsActive = 1";

            return await connection.QueryFirstOrDefaultAsync<Coupon>(
                sql, new { Code = code });
        }

        public async Task<Coupon?> GetByIdAsync(int couponId)
        {
            using var connection = _connectionFactory.CreateConnection();

            return await connection.QueryFirstOrDefaultAsync<Coupon>(
                "SELECT * FROM Coupons WHERE CouponId = @CouponId",
                new { CouponId = couponId });
        }

        public async Task<IEnumerable<Coupon>> GetAllAsync()
        {
            using var connection = _connectionFactory.CreateConnection();

            return await connection.QueryAsync<Coupon>(
                "SELECT * FROM Coupons ORDER BY CreatedAt DESC");
        }

        public async Task<int> CreateAsync(Coupon coupon)
        {
            using var connection = _connectionFactory.CreateConnection();

            var sql = @"
                INSERT INTO Coupons
                    (Code, Description, DiscountType, DiscountValue,
                     MinimumOrderAmount, MaxDiscountAmount,
                     UsageLimit, StartDate, ExpiryDate)
                VALUES
                    (@Code, @Description, @DiscountType, @DiscountValue,
                     @MinimumOrderAmount, @MaxDiscountAmount,
                     @UsageLimit, @StartDate, @ExpiryDate);
                SELECT SCOPE_IDENTITY();";

            return await connection.ExecuteScalarAsync<int>(sql, coupon);
        }

        public async Task<bool> IncrementUsageAsync(int couponId)
        {
            using var connection = _connectionFactory.CreateConnection();

            var sql = @"UPDATE Coupons
                        SET UsedCount = UsedCount + 1
                        WHERE CouponId = @CouponId";

            var rows = await connection.ExecuteAsync(
                sql, new { CouponId = couponId });
            return rows > 0;
        }

        public async Task<bool> UpdateAsync(Coupon coupon)
        {
            using var connection = _connectionFactory.CreateConnection();

            var sql = @"
                UPDATE Coupons SET
                    Description        = @Description,
                    DiscountType       = @DiscountType,
                    DiscountValue      = @DiscountValue,
                    MinimumOrderAmount = @MinimumOrderAmount,
                    MaxDiscountAmount  = @MaxDiscountAmount,
                    UsageLimit         = @UsageLimit,
                    ExpiryDate         = @ExpiryDate,
                    IsActive           = @IsActive
                WHERE CouponId = @CouponId";

            var rows = await connection.ExecuteAsync(sql, coupon);
            return rows > 0;
        }
    }
}
