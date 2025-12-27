/*
 * Проект: SD-HW-AsyncShop-PrakhovDanil
 * Файл: OutboxMessage.cs
 * Расположение: AsyncShop.Core/Outbox
 * ============================================================================
 * Дисциплина: "Конструирование программного обеспечения"
 * Группа: БПИ246-1
 * Студент: Прахов Данил
 * Дата: 26.12.2024
 */

namespace AsyncShop.Core.Outbox;

/// <summary>
/// Transactional Outbox pattern entity.
/// Messages are written to this table within the same transaction as business data,
/// then processed by a background worker to guarantee at-least-once delivery.
/// </summary>
public class OutboxMessage
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Type { get; set; } = string.Empty;
    public string Payload { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? ProcessedAt { get; set; }
}
