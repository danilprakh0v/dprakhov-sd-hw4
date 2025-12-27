/*
 * Проект: SD-HW-AsyncShop-PrakhovDanil
 * Файл: OrderStatusHub.cs
 * Расположение: AsyncShop.Services.Orders/Hubs
 * ============================================================================
 * Дисциплина: "Конструирование программного обеспечения"
 * Группа: БПИ246-1
 * Студент: Прахов Данил
 * Дата: 26.12.2024
 */

using Microsoft.AspNetCore.SignalR;

namespace AsyncShop.Services.Orders.Hubs;

public class OrderStatusHub : Hub
{
    public async Task JoinOrderGroup(string orderId)
    {
        await Groups.AddToGroupAsync(Context.ConnectionId, $"order-{orderId}");
    }

    public async Task LeaveOrderGroup(string orderId)
    {
        await Groups.RemoveFromGroupAsync(Context.ConnectionId, $"order-{orderId}");
    }
}
