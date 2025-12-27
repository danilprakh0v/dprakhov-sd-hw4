/*
 * Проект: SD-HW-AsyncShop-PrakhovDanil
 * Файл: PaymentsController.cs
 * Расположение: AsyncShop.Services.Payments/Controllers
 * ============================================================================
 * Дисциплина: "Конструирование программного обеспечения"
 * Группа: БПИ246-1
 * Студент: Прахов Данил
 * Дата: 26.12.2024
 */

using AsyncShop.Services.Payments.Data;
using AsyncShop.Services.Payments.Entities;
using AsyncShop.Shared.Dto;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace AsyncShop.Services.Payments.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PaymentsController : ControllerBase
{
    private readonly PaymentsDbContext _dbContext;
    private readonly ILogger<PaymentsController> _logger;

    public PaymentsController(PaymentsDbContext dbContext, ILogger<PaymentsController> logger)
    {
        _dbContext = dbContext;
        _logger = logger;
    }

    [HttpGet("health")]
    public async Task<ActionResult<object>> Health()
    {
        try
        {
            var canConnect = await _dbContext.Database.CanConnectAsync();
            return Ok(new { status = "ok", database = canConnect ? "connected" : "disconnected" });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Health check failed");
            return StatusCode(503, new { status = "error", message = ex.Message });
        }
    }

    [HttpGet("balance")]
    public async Task<ActionResult<object>> GetBalance([FromQuery] string customerId)
    {
        _logger.LogInformation("Getting balance for customer: {CustomerId}", customerId);
        
        if (string.IsNullOrWhiteSpace(customerId))
        {
            _logger.LogWarning("Customer ID is required");
            return BadRequest(new { error = "Customer ID is required" });
        }

        try
        {
            var account = await _dbContext.Accounts
                .FirstOrDefaultAsync(a => a.CustomerId == customerId);

            if (account == null)
            {
                _logger.LogInformation("Account not found, creating new one for {CustomerId}", customerId);
                account = new Account
                {
                    CustomerId = customerId,
                    Balance = 1000.00m
                };
                _dbContext.Accounts.Add(account);
                await _dbContext.SaveChangesAsync();
                _logger.LogInformation("Created new account for {CustomerId} with balance 1000", customerId);
            }

            _logger.LogInformation("Returning balance {Balance} for {CustomerId}", account.Balance, customerId);
            // Return as object to ensure valid JSON response
            return Ok(new { customerId = account.CustomerId, balance = account.Balance });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting balance for customer {CustomerId}", customerId);
            return StatusCode(500, new { error = "Internal server error", details = ex.Message });
        }
    }

    [HttpPost("deposit")]
    public async Task<ActionResult> Deposit([FromBody] DepositRequest request)
    {
        if (request.Amount <= 0)
            return BadRequest("Amount must be positive");

        var account = await _dbContext.Accounts
            .FirstOrDefaultAsync(a => a.CustomerId == request.CustomerId);

        if (account == null)
        {
            account = new Account
            {
                CustomerId = request.CustomerId,
                Balance = 1000.00m + request.Amount
            };
            _dbContext.Accounts.Add(account);
        }
        else
        {
            account.Balance += request.Amount;
        }

        await _dbContext.SaveChangesAsync();
        _logger.LogInformation("Deposited {Amount} to {CustomerId}. New balance: {Balance}", 
            request.Amount, request.CustomerId, account.Balance);

        return Ok(new { customerId = account.CustomerId, balance = account.Balance });
    }

    [HttpGet("accounts")]
    public async Task<ActionResult<IEnumerable<Account>>> GetAccounts()
    {
        _logger.LogInformation("Getting all accounts");
        try
        {
            var accounts = await _dbContext.Accounts.ToListAsync();
            return Ok(accounts);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting all accounts");
            return StatusCode(500, new { error = "Internal server error", details = ex.Message });
        }
    }

    [HttpPost("set-balance")]
    public async Task<ActionResult> SetBalance([FromBody] SetBalanceRequest request)
    {
        if (request.Balance < 0)
            return BadRequest("Balance cannot be negative");

        var account = await _dbContext.Accounts
            .FirstOrDefaultAsync(a => a.CustomerId == request.CustomerId);

        if (account == null)
        {
            account = new Account
            {
                CustomerId = request.CustomerId,
                Balance = request.Balance
            };
            _dbContext.Accounts.Add(account);
        }
        else
        {
            account.Balance = request.Balance;
        }

        await _dbContext.SaveChangesAsync();
        _logger.LogInformation("Set balance for {CustomerId} to {Balance}", 
            request.CustomerId, request.Balance);

        return Ok(new { customerId = account.CustomerId, balance = account.Balance });
    }

    [HttpDelete("accounts/{customerId}")]
    public async Task<ActionResult> DeleteAccount([FromRoute] string customerId)
    {
        _logger.LogInformation("Deleting account for customer {CustomerId}", customerId);

        try
        {
            var account = await _dbContext.Accounts
                .FirstOrDefaultAsync(a => a.CustomerId == customerId);

            if (account == null)
            {
                _logger.LogWarning("Account for {CustomerId} not found", customerId);
                return NotFound();
            }

            _dbContext.Accounts.Remove(account);
            await _dbContext.SaveChangesAsync();

            _logger.LogInformation("Account for {CustomerId} deleted successfully", customerId);

            return NoContent();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error deleting account for {CustomerId}", customerId);
            return StatusCode(500, new { error = "Internal server error", details = ex.Message });
        }
    }
}
