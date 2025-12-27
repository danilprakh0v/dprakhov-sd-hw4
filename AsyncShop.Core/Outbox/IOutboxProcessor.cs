/*
 * Проект: SD-HW-AsyncShop-PrakhovDanil
 * Файл: IOutboxProcessor.cs
 * Расположение: AsyncShop.Core/Outbox
 * ============================================================================
 * Дисциплина: "Конструирование программного обеспечения"
 * Группа: БПИ246-1
 * Студент: Прахов Данил
 * Дата: 26.12.2024
 */

namespace AsyncShop.Core.Outbox;

public interface IOutboxProcessor
{
    Task ProcessAsync(CancellationToken cancellationToken);
}
