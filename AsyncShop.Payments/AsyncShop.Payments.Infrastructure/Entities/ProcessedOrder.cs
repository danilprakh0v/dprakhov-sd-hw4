/*
 * Проект: SD-HW-AsyncShop-PrakhovDanil
 * Файл: ProcessedOrder.cs
 * Расположение: AsyncShop.Services.Payments/Entities
 * ============================================================================
 * Дисциплина: "Конструирование программного обеспечения"
 * Группа: БПИ246-1
 * Студент: Прахов Данил
 * Дата: 26.12.2024
 */

namespace AsyncShop.Services.Payments.Entities;

/// <summary>
/// Inbox pattern entity for idempotency.
/// Tracks which orders have already been processed to prevent duplicate payments.
/// </summary>
public class ProcessedOrder
{
    public Guid OrderId { get; set; }
    public DateTime ProcessedAt { get; set; } = DateTime.UtcNow;
    public bool Success { get; set; }
}
