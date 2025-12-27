/*
 * Проект: SD-HW-AsyncShop-PrakhovDanil
 * Файл: OutboxProcessor.cs
 * Расположение: AsyncShop.Services.Orders/Services
 * ============================================================================
 * Дисциплина: "Конструирование программного обеспечения"
 * Группа: БПИ246-1
 * Студент: Прахов Данил
 * Дата: 26.12.2024
 */

using System.Text.Json;
using AsyncShop.Core.Outbox;
using AsyncShop.Services.Orders.Data;
using AsyncShop.Shared.Contracts;
using MassTransit;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.DependencyInjection;

namespace AsyncShop.Services.Orders.Services;

/// <summary>
/// Background service implementing the Transactional Outbox pattern.
/// Polls the OutboxMessages table for unprocessed messages and publishes them to RabbitMQ.
/// This ensures at-least-once delivery: messages are only marked as processed after
/// successful publication to the broker.
/// </summary>
public class OutboxProcessor : BackgroundService, IOutboxProcessor
{
    private readonly IServiceScopeFactory _scopeFactory;
    private readonly ILogger<OutboxProcessor> _logger;
    private readonly TimeSpan _pollingInterval = TimeSpan.FromSeconds(1);

    public OutboxProcessor(IServiceScopeFactory scopeFactory, ILogger<OutboxProcessor> logger)
    {
        _scopeFactory = scopeFactory;
        _logger = logger;
    }

    public async Task ProcessAsync(CancellationToken cancellationToken)
    {
        await ProcessOutboxMessagesAsync(cancellationToken);
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        _logger.LogInformation("Outbox Processor started");

        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                await ProcessAsync(stoppingToken); // Use the interface method
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error processing outbox messages");
            }

            await Task.Delay(_pollingInterval, stoppingToken);
        }
    }

    private async Task ProcessOutboxMessagesAsync(CancellationToken cancellationToken)
    {
        using var scope = _scopeFactory.CreateScope();
        var dbContext = scope.ServiceProvider.GetRequiredService<OrdersDbContext>();
        var publishEndpoint = scope.ServiceProvider.GetRequiredService<IPublishEndpoint>();

        var messages = await dbContext.OutboxMessages
            .Where(m => m.ProcessedAt == null)
            .OrderBy(m => m.CreatedAt)
            .Take(10)
            .ToListAsync(cancellationToken);

        foreach (var message in messages)
        {
            try
            {
                object? eventMessage = message.Type switch
                {
                    nameof(OrderCreatedEvent) => JsonSerializer.Deserialize<OrderCreatedEvent>(message.Payload),
                    _ => null
                };

                if (eventMessage != null)
                {
                    await publishEndpoint.Publish(eventMessage, cancellationToken);
                    message.ProcessedAt = DateTime.UtcNow;
                    await dbContext.SaveChangesAsync(cancellationToken);

                    _logger.LogInformation("Published outbox message {MessageId} of type {Type}", 
                        message.Id, message.Type);
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to process outbox message {MessageId}", message.Id);
            }
        }
    }
}
