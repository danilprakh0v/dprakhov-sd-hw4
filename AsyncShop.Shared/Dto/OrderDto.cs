/*
 * Проект: SD-HW-AsyncShop-PrakhovDanil
 * Файл: OrderDto.cs
 * Расположение: AsyncShop.Shared/Dto
 * ============================================================================
 * Дисциплина: "Конструирование программного обеспечения"
 * Группа: БПИ246-1
 * Студент: Прахов Данил
 * Дата: 26.12.2024
 */

using AsyncShop.Shared.Enums;

namespace AsyncShop.Shared.Dto;

public record OrderDto
{
    public Guid Id { get; init; }
    public string CustomerId { get; init; } = string.Empty;
    public decimal Amount { get; init; }
    public OrderStatus Status { get; init; }
    public DateTime CreatedAt { get; init; }
}
