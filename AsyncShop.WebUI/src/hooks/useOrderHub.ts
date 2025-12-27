/*
 * Проект: SD-HW-AsyncShop-PrakhovDanil
 * Файл: useOrderHub.ts
 * Расположение: AsyncShop.WebUI/src/hooks
 * ============================================================================
 * Дисциплина: "Конструирование программного обеспечения"
 * Группа: БПИ246-1
 * Студент: Прахов Данил
 * Дата: 26.12.2024
 */

import { useEffect, useRef, useState, useCallback } from 'react';
import * as signalR from '@microsoft/signalr';
import { OrderStatusChangedEvent } from '../types';

const HUB_URL = '/ordershub';

export function useOrderHub(onStatusChanged: (event: OrderStatusChangedEvent) => void) {
    const [isConnected, setIsConnected] = useState(false);
    const connectionRef = useRef(null as any);
    const subscribedOrdersRef = useRef(new Set());

    useEffect(() => {
        const connection = new signalR.HubConnectionBuilder()
            .withUrl(HUB_URL)
            .withAutomaticReconnect()
            .configureLogging(signalR.LogLevel.Information)
            .build();

        connectionRef.current = connection;

        connection.on('OrderStatusChanged', (event: OrderStatusChangedEvent) => {
            onStatusChanged(event);
        });

        connection.onreconnecting(() => setIsConnected(false));
        connection.onreconnected(() => {
            setIsConnected(true);
            subscribedOrdersRef.current.forEach((orderId: string) => {
                connection.invoke('JoinOrderGroup', orderId);
            });
        });
        connection.onclose(() => setIsConnected(false));

        connection.start()
            .then(() => setIsConnected(true))
            .catch((err: any) => console.error('SignalR connection error:', err));

        return () => {
            connection.stop();
        };
    }, [onStatusChanged]);

    const subscribeToOrder = useCallback((orderId: string): void => {
        if (connectionRef.current?.state === signalR.HubConnectionState.Connected) {
            connectionRef.current.invoke('JoinOrderGroup', orderId);
            subscribedOrdersRef.current.add(orderId);
        }
    }, []);

    const unsubscribeFromOrder = useCallback((orderId: string): void => {
        if (connectionRef.current?.state === signalR.HubConnectionState.Connected) {
            connectionRef.current.invoke('LeaveOrderGroup', orderId);
            subscribedOrdersRef.current.delete(orderId);
        }
    }, []);

    return { isConnected, subscribeToOrder, unsubscribeFromOrder };
}
