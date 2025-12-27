/*
 * Проект: SD-HW-AsyncShop-PrakhovDanil
 * Файл: OutboxProcessor.cs
 * Расположение: AsyncShop.Services.Payments/Services
 * ============================================================================
 * Дисциплина: "Конструирование программного обеспечения"
 * Группа: БПИ246-1
 * Студент: Прахов Данил
 * Дата: 26.12.2024
 */

using System.Text.Json;
using AsyncShop.Services.Payments.Data;
using AsyncShop.Shared.Contracts;
using MassTransit;
using Microsoft.EntityFrameworkCore;

namespace AsyncShop.Services.Payments.Services;

/// <summary>
/// Background service implementing Transactional Outbox pattern for Payments service.
/// Ensures PaymentResultEvent is published to RabbitMQ only after DB commit.
/// </summary>
public class OutboxProcessor : BackgroundService
{
    private readonly IServiceScopeFactory _scopeFactory;
    private readonly ILogger<OutboxProcessor> _logger;
    private readonly TimeSpan _pollingInterval = TimeSpan.FromSeconds(1);

    public OutboxProcessor(IServiceScopeFactory scopeFactory, ILogger<OutboxProcessor> logger)
    {
        _scopeFactory = scopeFactory;
        _logger = logger;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        _logger.LogInformation("Payments Outbox Processor started");

        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                await ProcessOutboxMessagesAsync(stoppingToken);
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
        var dbContext = scope.ServiceProvider.GetRequiredService<PaymentsDbContext>();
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
                    nameof(PaymentResultEvent) => JsonSerializer.Deserialize<PaymentResultEvent>(message.Payload),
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
