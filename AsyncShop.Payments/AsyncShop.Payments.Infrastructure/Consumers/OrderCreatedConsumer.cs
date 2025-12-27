/*
 * Проект: SD-HW-AsyncShop-PrakhovDanil
 * Файл: OrderCreatedConsumer.cs
 * Расположение: AsyncShop.Services.Payments/Consumers
 * ============================================================================
 * Дисциплина: "Конструирование программного обеспечения"
 * Группа: БПИ246-1
 * Студент: Прахов Данил
 * Дата: 26.12.2024
 */

using System.Text.Json;
using AsyncShop.Core.Outbox;
using AsyncShop.Services.Payments.Data;
using AsyncShop.Services.Payments.Entities;
using AsyncShop.Services.Payments.Services;
using AsyncShop.Shared.Contracts;
using MassTransit;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace AsyncShop.Services.Payments.Consumers;

/// <summary>
/// Consumes OrderCreatedEvent from RabbitMQ.
/// Implements Inbox pattern for idempotency - checks if order was already processed.
/// Uses Transactional Outbox for reliable PaymentResultEvent publishing.
/// </summary>
public class OrderCreatedConsumer : IConsumer<OrderCreatedEvent>
{
    private readonly PaymentsDbContext _dbContext;
    private readonly PaymentService _paymentService;
    private readonly ILogger<OrderCreatedConsumer> _logger;

    public OrderCreatedConsumer(
        PaymentsDbContext dbContext,
        PaymentService paymentService,
        ILogger<OrderCreatedConsumer> logger)
    {
        _dbContext = dbContext;
        _paymentService = paymentService;
        _logger = logger;
    }

    public async Task Consume(ConsumeContext<OrderCreatedEvent> context)
    {
        var message = context.Message;

        var alreadyProcessed = await _dbContext.ProcessedOrders
            .AnyAsync(p => p.OrderId == message.OrderId);

        if (alreadyProcessed)
        {
            _logger.LogInformation("Order {OrderId} already processed, skipping (idempotency check)", message.OrderId);
            return;
        }

        var (success, errorMessage) = await _paymentService.ProcessPaymentAsync(
            message.CustomerId,
            message.Amount,
            context.CancellationToken);

        await using var transaction = await _dbContext.Database.BeginTransactionAsync();

        var processedOrder = new ProcessedOrder
        {
            OrderId = message.OrderId,
            Success = success
        };
        _dbContext.ProcessedOrders.Add(processedOrder);

        var outboxMessage = new OutboxMessage
        {
            Type = nameof(PaymentResultEvent),
            Payload = JsonSerializer.Serialize(new PaymentResultEvent
            {
                OrderId = message.OrderId,
                Success = success,
                ErrorMessage = errorMessage,
                ProcessedAt = DateTime.UtcNow
            })
        };
        _dbContext.OutboxMessages.Add(outboxMessage);

        await _dbContext.SaveChangesAsync();
        await transaction.CommitAsync();

        _logger.LogInformation("Order {OrderId} payment processed: success={Success}", message.OrderId, success);
    }
}
