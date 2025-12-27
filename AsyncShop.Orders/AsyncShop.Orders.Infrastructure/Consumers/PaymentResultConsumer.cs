/*
 * Проект: SD-HW-AsyncShop-PrakhovDanil
 * Файл: PaymentResultConsumer.cs
 * Расположение: AsyncShop.Services.Orders/Consumers
 * ============================================================================
 * Дисциплина: "Конструирование программного обеспечения"
 * Группа: БПИ246-1
 * Студент: Прахов Данил
 * Дата: 26.12.2024
 */

using AsyncShop.Services.Orders.Data;
using AsyncShop.Services.Orders.Hubs;
using AsyncShop.Shared.Contracts;
using AsyncShop.Shared.Enums;
using MassTransit;
using Microsoft.AspNetCore.SignalR;
using Microsoft.Extensions.Logging;

namespace AsyncShop.Services.Orders.Consumers;

public class PaymentResultConsumer : IConsumer<PaymentResultEvent>
{
    private readonly OrdersDbContext _dbContext;
    private readonly IHubContext<OrderStatusHub> _hubContext;
    private readonly ILogger<PaymentResultConsumer> _logger;

    public PaymentResultConsumer(
        OrdersDbContext dbContext,
        IHubContext<OrderStatusHub> hubContext,
        ILogger<PaymentResultConsumer> logger)
    {
        _dbContext = dbContext;
        _hubContext = hubContext;
        _logger = logger;
    }

    public async Task Consume(ConsumeContext<PaymentResultEvent> context)
    {
        var message = context.Message;
        var order = await _dbContext.Orders.FindAsync(message.OrderId);

        if (order == null)
        {
            _logger.LogWarning("Order {OrderId} not found for payment result", message.OrderId);
            return;
        }

        order.Status = message.Success ? OrderStatus.Paid : OrderStatus.Failed;
        await _dbContext.SaveChangesAsync();

        _logger.LogInformation("Order {OrderId} status updated to {Status}", order.Id, order.Status);

            await _hubContext.Clients
            .Group($"order-{order.Id}")
            .SendAsync("OrderStatusChanged", new
            {
                orderId = order.Id,
                status = order.Status.ToString(),
                errorMessage = message.ErrorMessage
            });
    }
}
