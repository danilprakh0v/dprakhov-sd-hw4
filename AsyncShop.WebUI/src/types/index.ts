/*
 * Проект: SD-HW-AsyncShop-PrakhovDanil
 * Файл: types.ts
 * Расположение: AsyncShop.WebUI/src/types
 * ============================================================================
 * Дисциплина: "Конструирование программного обеспечения"
 * Группа: БПИ246-1
 * Студент: Прахов Данил
 * Дата: 26.12.2024
 */

export type OrderStatus = 'New' | 'Paid' | 'Failed';

export interface Order {
    id: string;
    customerId: string;
    amount: number;
    status: OrderStatus;
    createdAt: string;
}

export interface CreateOrderRequest {
    customerId: string;
    amount: number;
}

export interface OrderStatusChangedEvent {
    orderId: string;
    status: OrderStatus;
    errorMessage?: string;
}

export interface Account {
    customerId: string;
    balance: number;
}
