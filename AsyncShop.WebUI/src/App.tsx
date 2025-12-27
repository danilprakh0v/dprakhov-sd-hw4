/*
 * Проект: SD-HW-AsyncShop-PrakhovDanil
 * Файл: App.tsx
 * Расположение: AsyncShop.WebUI/src
 * ============================================================================
 * Дисциплина: "Конструирование программного обеспечения"
 * Группа: БПИ246-1
 * Студент: Прахов Данил
 * Дата: 26.12.2024
 */

import { useState, useEffect, useCallback, Component, ErrorInfo, ReactNode, createElement } from 'react';
import { Order, CreateOrderRequest, OrderStatusChangedEvent } from './types';
import { useOrderHub } from './hooks/useOrderHub';
import { OrdersTable } from './components/OrdersTable';
import { AccountCard } from './components/AccountCard';
import { LoginModal } from './components/LoginModal';
import { AdminPanel } from './components/AdminPanel';

const API_URL = '/api/orders';

// === Error Boundary (simplified) ===
const ErrorBoundary = ({ children }: any): any => {
    try {
        return children;
    } catch (error) {
        console.error("UI Error:", error);
        return (
            createElement('div', { style: { padding: '2rem', textAlign: 'center', color: '#ef4444' } },
                createElement('h2', {}, 'Что-то пошло не так'),
                createElement('button', {
                    className: 'btn-premium',
                    onClick: () => window.location.reload()
                }, 'Перезагрузить')
            )
        );
    }
};

// === Main App Logic ===

function AppContent() {
    // Global User State - Managed from Wallet View
    const [activeUserId, setActiveUserId] = useState(null as string | null);
    const [userRole, setUserRole] = useState('user' as 'user' | 'admin');
    const [loginModalOpen, setLoginModalOpen] = useState(false);

    // UI State
    const [activeTab, setActiveTab] = useState('orders' as any);
    const [orders, setOrders] = useState([] as Order[]);
    const [isLoading, setIsLoading] = useState(false);

    // Create Order Form State
    const [createAmount, setCreateAmount] = useState('100');

    // Notifications
    const [toast, setToast] = useState(null as any);

    // --- SignalR & Data Fetching ---

    const handleStatusChanged = useCallback((event: OrderStatusChangedEvent): void => {
        setOrders((prev: any) => {
            if (!Array.isArray(prev)) return [];
            return prev.map(order =>
                order.id === event.orderId
                    ? { ...order, status: event.status }
                    : order
            );
        });

        if (event.status === 'Failed') {
            setToast({ message: `Заказ ${event.orderId.slice(0, 8)} не оплачен`, type: 'error' });
        } else if (event.status === 'Paid') {
            setToast({ message: `Заказ ${event.orderId.slice(0, 8)} оплачен!`, type: 'success' });
        }
    }, []);

    const { subscribeToOrder } = useOrderHub(handleStatusChanged);

    const fetchOrders = useCallback(async (): Promise<void> => {
        if (!activeUserId) return;

        try {
            const response = await fetch(API_URL);
            if (!response.ok) return;
            const data = await response.json();

            if (Array.isArray(data)) {
                // Filter orders by Active User
                // --- ИСПРАВЛЕНО: добавлена проверка типа ---
                const userOrders = data.filter((order) => typeof order.customerId === 'string' && order.customerId === activeUserId);
                setOrders(userOrders);

                // Subscribe to updates
                userOrders.forEach((order: Order) => {
                    if (order && order.id) subscribeToOrder(order.id);
                });
            }
        } catch (error) {
            console.error('Failed to fetch orders:', error);
        }
    }, [activeUserId, subscribeToOrder]);

    // Initial Fetch & Polling
    useEffect(() => {
        if (activeUserId) {
            fetchOrders();
            const interval = setInterval(fetchOrders, 3000);
            return () => clearInterval(interval);
        }
    }, [fetchOrders, activeUserId]);

    // --- Actions ---

    const handleCreateOrder = async (): Promise<void> => {
        if (!activeUserId) {
            setToast({ message: 'Войдите в систему в разделе "Мой счёт"', type: 'error' });
            return;
        }

        if (!createAmount || parseFloat(createAmount) <= 0) {
            setToast({ message: 'Введите корректную сумму', type: 'error' });
            return;
        }

        setIsLoading(true);
        try {
            const request: CreateOrderRequest = {
                customerId: activeUserId,
                amount: parseFloat(createAmount)
            };

            const response = await fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(request)
            });

            if (response.ok) {
                const newOrder = await response.json();
                setOrders((prev: any) => [newOrder, ...prev]);
                subscribeToOrder(newOrder.id);
                setToast({ message: 'Заказ создан', type: 'success' });
            } else {
                throw new Error('Creation failed');
            }
        } catch (error) {
            setToast({ message: 'Ошибка при создании заказа', type: 'error' });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="layout">
            <header className="navbar">
                <div className="container navbar-content">
                    {/* Left: Branding & Logo */}
                    <div className="logo-group">
                        <img src="/logo-ashop.svg" alt="Logo" className="logo-icon" />
                        <div className="logo-text">Async Shop</div>
                    </div>

                    {/* Center: Navigation Pills */}
                    <nav className="nav-pills">
                        {userRole === 'admin' ? (
                            <button
                                className={`nav-link ${activeTab === 'admin' ? 'active' : ''}`}
                                onClick={() => setActiveTab('admin')}
                            >
                                Администратор
                            </button>
                        ) : (
                            <>
                                <button
                                    className={`nav-link ${activeTab === 'wallet' ? 'active' : ''}`}
                                    onClick={() => setActiveTab('wallet')}
                                >
                                    Мой счёт
                                </button>
                                <button
                                    className={`nav-link ${activeTab === 'orders' ? 'active' : ''}`}
                                    onClick={() => setActiveTab('orders')}
                                >
                                    Мои заказы
                                </button>
                            </>
                        )}
                    </nav>

                    {/* Right: User Status Indicator */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <button
                            onClick={() => setLoginModalOpen(true)}
                            style={{
                                cursor: 'pointer',
                                background: 'none',
                                border: 'none',
                                padding: 0
                            }}
                        >
                            {activeUserId || userRole === 'admin' ? (
                                <div className="badge-pill badge-paid" style={{ textTransform: 'none', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                    {userRole === 'admin' ? (
                                        <>
                                            <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
                                            Admin
                                        </>
                                    ) : `ID: ${activeUserId}`}
                                </div>
                            ) : (
                                <div className="badge-pill badge-new">Гость</div>
                            )}
                        </button>
                    </div>
                </div>
            </header>

            <main className="container" style={{ padding: '2rem 1.5rem' }}>
                {/* Login Modal */}
                <LoginModal
                    isOpen={loginModalOpen}
                    onClose={() => setLoginModalOpen(false)}
                    onLoginUser={(id: string) => {
                        setActiveUserId(id);
                        setUserRole('user');
                        setActiveTab('wallet');
                        setToast({ message: `Добро пожаловать, ${id}`, type: 'success' });
                    }}
                    onLoginAdmin={() => {
                        setActiveUserId(null);
                        setUserRole('admin');
                        setActiveTab('admin');
                        setToast({ message: 'Добро пожаловать, администратор!', type: 'success' });
                    }}
                />

                {/* Toast Notification */}
                {toast && (
                    <div style={{
                        position: 'fixed', bottom: 20, right: 20,
                        background: 'rgba(26, 21, 44, 0.95)', border: '1px solid var(--glass-border)',
                        padding: '16px 24px', borderRadius: 12, color: 'white', zIndex: 2000,
                        boxShadow: '0 8px 32px rgba(0,0,0,0.5)', cursor: 'pointer'
                    }} onClick={() => setToast(null)}>
                        {toast.message}
                    </div>
                )}

                {/* Admin Panel */}
                {userRole === 'admin' && activeTab === 'admin' && (
                    <AdminPanel
                        onLogout={() => {
                            setActiveUserId(null);
                            setUserRole('user');
                            setActiveTab('orders');
                            setToast({ message: 'Вы вышли из системы', type: 'success' });
                        }}
                    />
                )}

                {activeTab === 'orders' && (
                    <div className="fade-in">
                        <h1 style={{ marginBottom: '1.5rem', fontWeight: 700, fontSize: '2rem' }}>Мои заказы</h1>

                        {!activeUserId ? (
                            <div className="dashboard-panel" style={{ textAlign: 'center', padding: '4rem' }}>
                                <h3 style={{ color: '#ddd6fe', marginBottom: '1rem' }}>Пожалуйста, авторизуйтесь</h3>
                                <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
                                    Чтобы просматривать и создавать заказы, войдите в систему
                                </p>
                                <button className="btn-premium" onClick={() => setLoginModalOpen(true)}>
                                    Открыть вход
                                </button>
                            </div>
                        ) : (
                            <>
                                {/* Create Order Panel */}
                                <div className="dashboard-panel">
                                    <div className="panel-header">
                                        <h3 className="panel-title">Оформить новый заказ</h3>
                                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.5rem' }}>
                                            Укажите сумму для мгновенной обработки заказа
                                        </p>
                                    </div>

                                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
                                        <div style={{ flex: 1, maxWidth: '400px' }}>
                                            <input
                                                type="number"
                                                className="input-premium"
                                                value={createAmount}
                                                onChange={(e: any) => setCreateAmount(e.target.value)}
                                                placeholder="Сумма в рублях"
                                            />
                                        </div>
                                        <button className="btn-premium" onClick={handleCreateOrder} disabled={isLoading} style={{ flexShrink: 0 }}>
                                            {isLoading ? 'Обработка...' : 'Создать заказ'}
                                        </button>
                                    </div>

                                    <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <button
                                            style={{ background: 'transparent', border: 'none', color: 'var(--primary)', cursor: 'pointer', fontWeight: 600, padding: 0 }}
                                            onClick={() => fetchOrders()}
                                        >
                                            Обновить список
                                        </button>
                                        <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                                            Клиент: <b>{activeUserId}</b>
                                        </span>
                                    </div>
                                </div>

                                {/* Orders List Panel */}
                                <div className="dashboard-panel">
                                    <div className="panel-header" style={{ borderLeftColor: 'var(--success)' }}>
                                        <h3 className="panel-title">История транзакций</h3>
                                    </div>
                                    <OrdersTable orders={orders} />

                                    <div style={{ marginTop: '1.5rem', padding: '1rem', background: 'rgba(0,0,0,0.2)', borderRadius: 12 }}>
                                        <code style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                                            Система работает в реальном времени через SignalR и RabbitMQ
                                        </code>
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                )}

                {activeTab === 'wallet' && userRole === 'user' && (
                    <div className="fade-in" style={{ maxWidth: '600px', margin: '0 auto' }}>
                        <AccountCard
                            customerId={activeUserId}
                            onLogin={(id: any) => {
                                setActiveUserId(id);
                                setUserRole('user');
                                setToast({ message: `Добро пожаловать, ${id}`, type: 'success' });
                            }}
                            onLogout={() => {
                                setActiveUserId(null);
                                setUserRole('user');
                                setOrders([]);
                                setToast({ message: 'Вы вышли из системы', type: 'success' });
                            }}
                        />
                    </div>
                )}
            </main>
        </div>
    );
}

export function App() {
    return (
        createElement(ErrorBoundary, { children: createElement(AppContent) })
    );
}
