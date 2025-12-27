/*
 * Проект: SD-HW-AsyncShop-PrakhovDanil
 * Файл: PaymentService.cs
 * Расположение: AsyncShop.Services.Payments/Services
 * ============================================================================
 * Дисциплина: "Конструирование программного обеспечения"
 * Группа: БПИ246-1
 * Студент: Прахов Данил
 * Дата: 26.12.2024
 */

using AsyncShop.Services.Payments.Data;
using AsyncShop.Services.Payments.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace AsyncShop.Services.Payments.Services;

public class PaymentService
{
    private readonly PaymentsDbContext _dbContext;
    private readonly ILogger<PaymentService> _logger;

    public PaymentService(PaymentsDbContext dbContext, ILogger<PaymentService> logger)
    {
        _dbContext = dbContext;
        _logger = logger;
    }

    /// <summary>
    /// Attempts to deduct the specified amount from the customer's account.
    /// Uses optimistic concurrency to prevent race conditions and negative balances.
    /// </summary>
    public async Task<(bool Success, string? ErrorMessage)> ProcessPaymentAsync(
        string customerId, 
        decimal amount,
        CancellationToken cancellationToken = default)
    {
        var account = await _dbContext.Accounts
            .FirstOrDefaultAsync(a => a.CustomerId == customerId, cancellationToken);

        if (account == null)
        {
            account = new Account
            {
                CustomerId = customerId,
                Balance = 1000.00m
            };
            _dbContext.Accounts.Add(account);
            await _dbContext.SaveChangesAsync(cancellationToken);
        }

        if (account.Balance < amount)
        {
            _logger.LogWarning("Insufficient funds for customer {CustomerId}: balance {Balance}, requested {Amount}",
                customerId, account.Balance, amount);
            return (false, "Insufficient funds");
        }

        try
        {
            account.Balance -= amount;
            await _dbContext.SaveChangesAsync(cancellationToken);

            _logger.LogInformation("Payment processed for customer {CustomerId}: deducted {Amount}, new balance {Balance}",
                customerId, amount, account.Balance);

            return (true, null);
        }
        catch (DbUpdateConcurrencyException)
        {
            _logger.LogWarning("Concurrency conflict for customer {CustomerId}, retrying...", customerId);
            return (false, "Concurrency conflict, please retry");
        }
    }
}
