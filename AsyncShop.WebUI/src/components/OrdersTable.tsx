/*
 * Проект: SD-HW-AsyncShop-PrakhovDanil
 * Файл: OrdersTable.tsx
 * Расположение: AsyncShop.WebUI/src/components
 * ============================================================================
 * Дисциплина: "Конструирование программного обеспечения"
 * Группа: БПИ246-1
 * Студент: Прахов Данил
 * Дата: 26.12.2024
 */

import React from 'react';
import { Order, OrderStatus } from '../types';

interface OrdersTableProps {
    orders: Order[];
}

const statusLabels: Record<OrderStatus, string> = {
    New: 'Ожидание',
    Paid: 'Оплачен',
    Failed: 'Ошибка'
};

const getBadgeClass = (status: OrderStatus) => {
    switch (status) {
        case 'New': return 'badge-new';
        case 'Paid': return 'badge-paid';
        case 'Failed': return 'badge-failed';
        default: return '';
    }
};

export const OrdersTable = ({ orders }: OrdersTableProps): any => {
    return (
        <div style={{ overflowX: 'auto' }}>
            <table className="orders-table">
                <thead>
                    <tr>
                        <th>ID Заказа</th>
                        <th>Сумма</th>
                        <th>Статус</th>
                        <th>Создан</th>
                        <th>Обработан</th>
                    </tr>
                </thead>
                <tbody>
                    {orders.length === 0 ? (
                        <tr>
                            <td colSpan={5} style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                                У вас пока нет заказов
                            </td>
                        </tr>
                    ) : (
                        orders.map((order: Order) => {
                            // --- ИСПРАВЛЕНО: добавлена проверка типа ---
                            if (typeof order.customerId !== 'string') {
                                console.error('Invalid order object: customerId is not a string', order);
                                return null; // Пропустить некорректный заказ
                            }
                            return (
                                <tr key={order.id}>
                                    <td style={{ fontFamily: 'monospace', fontSize: '0.85rem', color: 'var(--primary)', fontWeight: 600 }}>
                                        {order.id.slice(0, 13)}...
                                    </td>
                                    <td style={{ fontWeight: '700', fontSize: '1rem', color: '#fff' }}>
                                        {order.amount.toLocaleString()} ₽
                                    </td>
                                    <td>
                                        <span className={`badge-pill ${getBadgeClass(order.status)}`}>
                                            {statusLabels[order.status]}
                                        </span>
                                    </td>
                                    <td style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                                        {new Date(order.createdAt).toLocaleDateString()} {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </td>
                                    <td style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                                        {order.status !== 'New' ? new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '-'}
                                    </td>
                                </tr>
                            );
                        })
                    )}
                </tbody>
            </table>
        </div>
    );
};
