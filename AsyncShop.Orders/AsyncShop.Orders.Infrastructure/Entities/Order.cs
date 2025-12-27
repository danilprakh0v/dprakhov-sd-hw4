/*
 * Проект: SD-HW-AsyncShop-PrakhovDanil
 * Файл: Order.cs
 * Расположение: AsyncShop.Services.Orders/Entities
 * ============================================================================
 * Дисциплина: "Конструирование программного обеспечения"
 * Группа: БПИ246-1
 * Студент: Прахов Данил
 * Дата: 26.12.2024
 */

using AsyncShop.Core.Entities;
using AsyncShop.Shared.Enums;

namespace AsyncShop.Services.Orders.Entities;

public class Order : BaseEntity
{
    public string CustomerId { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public OrderStatus Status { get; set; } = OrderStatus.New;
}
