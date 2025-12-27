/*
 * Проект: SD-HW-AsyncShop-PrakhovDanil
 * Файл: OrderCreatedEvent.cs
 * Расположение: AsyncShop.Shared/Contracts
 * ============================================================================
 * Дисциплина: "Конструирование программного обеспечения"
 * Группа: БПИ246-1
 * Студент: Прахов Данил
 * Дата: 26.12.2024
 */

namespace AsyncShop.Shared.Contracts;

public record OrderCreatedEvent
{
    public Guid OrderId { get; init; }
    public string CustomerId { get; init; } = string.Empty;
    public decimal Amount { get; init; }
    public DateTime CreatedAt { get; init; }
}
