/*
 * Проект: SD-HW-AsyncShop-PrakhovDanil
 * Файл: DepositRequest.cs
 * Расположение: AsyncShop.Shared/Dto
 * ============================================================================
 * Дисциплина: "Конструирование программного обеспечения"
 * Группа: БПИ246-1
 * Студент: Прахов Данил
 * Дата: 26.12.2024
 */

namespace AsyncShop.Shared.Dto;

public class DepositRequest
{
    public string CustomerId { get; set; } = string.Empty;
    public decimal Amount { get; set; }
}
