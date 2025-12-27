/*
 * Проект: SD-HW-AsyncShop-PrakhovDanil
 * Файл: SetBalanceRequest.cs
 * Расположение: AsyncShop.Shared/Dto
 * ============================================================================
 * Дисциплина: "Конструирование программного обеспечения"
 * Группа: БПИ246-1
 * Студент: Прахов Данил
 * Дата: 27.12.2024
 */

namespace AsyncShop.Shared.Dto;

public class SetBalanceRequest
{
    public string CustomerId { get; set; } = string.Empty;
    public decimal Balance { get; set; }
}
