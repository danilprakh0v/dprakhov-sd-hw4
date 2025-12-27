/*
 * Проект: SD-HW-AsyncShop-PrakhovDanil
 * Файл: OrderCard.tsx
 * Расположение: AsyncShop.WebUI/src/components
 * ============================================================================
 * Дисциплина: "Конструирование программного обеспечения"
 * Группа: БПИ246-1
 * Студент: Прахов Данил
 * Дата: 26.12.2024
 */

import { useState, useEffect } from 'react';
import { Order, OrderStatus } from '../types';

interface OrderCardProps {
    order: Order;
}

const statusLabels: Record<OrderStatus, string> = {
    New: 'Новый',
    Paid: 'Оплачен',
    Failed: 'Ошибка'
};

export function OrderCard({ order }: OrderCardProps): any {
    const [isAnimating, setIsAnimating] = useState(false);
    const [prevStatus, setPrevStatus] = useState(order.status);

    useEffect((): ReturnType<React.EffectCallback> => {
        if (order.status !== prevStatus) {
            setIsAnimating(true);
            setPrevStatus(order.status);
            const timer = setTimeout(() => setIsAnimating(false), 600);
            return () => clearTimeout(timer);
        }
    }, [order.status, prevStatus]);

    const formatDate = (dateString: string): string => {
        return new Date(dateString).toLocaleString('ru-RU', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const formatAmount = (amount: number): string => {
        return new Intl.NumberFormat('ru-RU', {
            style: 'currency',
            currency: 'RUB',
            minimumFractionDigits: 0
        }).format(amount);
    };

    const getStatusColor = (status: OrderStatus): string => {
        switch (status) {
            case 'New': return 'var(--warning)';
            case 'Paid': return 'var(--success)';
            case 'Failed': return 'var(--error)';
            default: return 'var(--text-secondary)';
        }
    };

    const glowStyle: React.CSSProperties = {
        boxShadow: `0 0 20px ${getStatusColor(order.status)}40`,
        borderColor: `${getStatusColor(order.status)}80`
    };

    return (
        <div className="order-card glass-card" style={glowStyle}>
            <div className="order-card__header">
                <span className="order-card__id">#{order.id.slice(0, 8)}</span>
                <span className={`status-badge status-badge--${order.status.toLowerCase()} ${isAnimating ? 'animating' : ''}`}>
                    <span className="status-dot"></span>
                    {statusLabels[order.status]}
                </span>
            </div>
            <div className="order-card__amount" style={{
                color: 'var(--text-primary)',
                fontWeight: '800',
                fontSize: '1.5rem',
                textShadow: '0 2px 10px rgba(0,0,0,0.3)'
            }}>
                {formatAmount(order.amount)}
            </div>
            <div className="order-card__customer" style={{ color: 'var(--text-secondary)', fontWeight: '500' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ marginRight: '6px' }}>
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                </svg>
                {order.customerId}
            </div>
            <div className="order-card__footer">
                <span className="order-card__date">{formatDate(order.createdAt)}</span>
            </div>
        </div>
    );
}
