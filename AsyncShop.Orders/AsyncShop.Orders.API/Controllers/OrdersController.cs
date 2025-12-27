/*
 * Проект: SD-HW-AsyncShop-PrakhovDanil
 * Файл: OrdersController.cs
 * Расположение: AsyncShop.Services.Orders/Controllers
 * ============================================================================
 * Дисциплина: "Конструирование программного обеспечения"
 * Группа: БПИ246-1
 * Студент: Прахов Данил
 * Дата: 26.12.2024
 */

using System.Text.Json;
using AsyncShop.Core.Outbox;
using AsyncShop.Services.Orders.Data;
using AsyncShop.Services.Orders.Entities;
using AsyncShop.Shared.Contracts;
using AsyncShop.Shared.Dto;
using AsyncShop.Shared.Enums;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace AsyncShop.Services.Orders.Controllers;

[ApiController]
[Route("api/[controller]")]
public class OrdersController : ControllerBase
{
    private readonly OrdersDbContext _dbContext;
    private readonly ILogger<OrdersController> _logger;

    public OrdersController(OrdersDbContext dbContext, ILogger<OrdersController> logger)
    {
        _dbContext = dbContext;
        _logger = logger;
    }

    [HttpPost]
    public async Task<ActionResult<OrderDto>> CreateOrder([FromBody] CreateOrderRequest request)
    {
        _logger.LogInformation("Creating order for customer {CustomerId} with amount {Amount}", 
            request.CustomerId, request.Amount);

        var order = new Order
        {
            CustomerId = request.CustomerId,
            Amount = request.Amount,
            Status = OrderStatus.New
        };

        var outboxMessage = new OutboxMessage
        {
            Type = nameof(OrderCreatedEvent),
            Payload = JsonSerializer.Serialize(new OrderCreatedEvent
            {
                OrderId = order.Id,
                CustomerId = order.CustomerId,
                Amount = order.Amount,
                CreatedAt = order.CreatedAt
            })
        };

        await using var transaction = await _dbContext.Database.BeginTransactionAsync();
        
        _dbContext.Orders.Add(order);
        _dbContext.OutboxMessages.Add(outboxMessage);
        await _dbContext.SaveChangesAsync();
        
        await transaction.CommitAsync();

        _logger.LogInformation("Order {OrderId} created successfully", order.Id);

        return CreatedAtAction(nameof(GetOrder), new { id = order.Id }, MapToDto(order));
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<OrderDto>> GetOrder(Guid id)
    {
        var order = await _dbContext.Orders.FindAsync(id);
        
        if (order == null)
            return NotFound();

        return Ok(MapToDto(order));
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<OrderDto>>> GetOrders([FromQuery] string? customerId = null)
    {
        _logger.LogInformation("Getting orders, customerId filter: {CustomerId}", customerId ?? "none");
        
        try
        {
            var query = _dbContext.Orders.AsQueryable();

            if (!string.IsNullOrEmpty(customerId))
                query = query.Where(o => o.CustomerId == customerId);

            var orders = await query
                .OrderByDescending(o => o.CreatedAt)
                .Take(100)
                .ToListAsync();

            _logger.LogInformation("Returning {Count} orders", orders.Count);
            return Ok(orders.Select(MapToDto));
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting orders");
            return StatusCode(500, new { error = "Internal server error", details = ex.Message });
        }
    }

    [HttpDelete("{id:guid}")]
    public async Task<ActionResult> DeleteOrder(Guid id)
    {
        _logger.LogInformation("Deleting order {OrderId}", id);

        try
        {
            var order = await _dbContext.Orders.FindAsync(id);
            
            if (order == null)
            {
                _logger.LogWarning("Order {OrderId} not found", id);
                return NotFound();
            }

            _dbContext.Orders.Remove(order);
            await _dbContext.SaveChangesAsync();

            _logger.LogInformation("Order {OrderId} deleted successfully", id);

            return NoContent();
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error deleting order {OrderId}", id);
            return StatusCode(500, new { error = "Internal server error", details = ex.Message });
        }
    }

    private static OrderDto MapToDto(Order order) => new()
    {
        Id = order.Id,
        CustomerId = order.CustomerId,
        Amount = order.Amount,
        Status = order.Status,
        CreatedAt = order.CreatedAt
    };
}
