/*
 * Проект: SD-HW-AsyncShop-PrakhovDanil
 * Файл: CreateOrderRequest.cs
 * Расположение: AsyncShop.Shared/Dto
 * ============================================================================
 * Дисциплина: "Конструирование программного обеспечения"
 * Группа: БПИ246-1
 * Студент: Прахов Данил
 * Дата: 26.12.2024
 */

namespace AsyncShop.Shared.Dto;

public record CreateOrderRequest
{
    public string CustomerId { get; init; } = string.Empty;
    public decimal Amount { get; init; }
}
