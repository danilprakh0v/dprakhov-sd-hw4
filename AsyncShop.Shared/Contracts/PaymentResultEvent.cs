/*
 * Проект: SD-HW-AsyncShop-PrakhovDanil
 * Файл: PaymentResultEvent.cs
 * Расположение: AsyncShop.Shared/Contracts
 * ============================================================================
 * Дисциплина: "Конструирование программного обеспечения"
 * Группа: БПИ246-1
 * Студент: Прахов Данил
 * Дата: 26.12.2024
 */

namespace AsyncShop.Shared.Contracts;

public record PaymentResultEvent
{
    public Guid OrderId { get; init; }
    public bool Success { get; init; }
    public string? ErrorMessage { get; init; }
    public DateTime ProcessedAt { get; init; }
}
