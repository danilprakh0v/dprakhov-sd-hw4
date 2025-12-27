/*
 * Проект: SD-HW-AsyncShop-PrakhovDanil
 * Файл: Account.cs
 * Расположение: AsyncShop.Services.Payments/Entities
 * ============================================================================
 * Дисциплина: "Конструирование программного обеспечения"
 * Группа: БПИ246-1
 * Студент: Прахов Данил
 * Дата: 26.12.2024
 */

using AsyncShop.Core.Entities;

namespace AsyncShop.Services.Payments.Entities;

public class Account : BaseEntity
{
    public string CustomerId { get; set; } = string.Empty;
    public decimal Balance { get; set; }
    
    /// <summary>
    /// Row version for optimistic concurrency control.
    /// Prevents race conditions during parallel balance updates.
    /// </summary>
    public uint RowVersion { get; set; }
}
