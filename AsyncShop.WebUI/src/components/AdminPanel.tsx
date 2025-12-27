/*
 * Проект: SD-HW-AsyncShop-Prakhov
 * Файл: AdminPanel.tsx
 * Расположение: AsyncShop.WebUI/src/components
 * ============================================================================
 * Дисциплина: "Конструирование программного обеспечения"
 * Группа: БПИ246-1
 * Студент: Прахов Данил
 * Дата: 27.12.2024
 */

import React, { useState, useEffect } from 'react';
import { RefreshCw } from 'react-feather';

// Standard Feather Icons as inline SVGs for reliability
const TrashIcon = () => <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>;
const EditIcon = () => <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4L18.5 2.5z"></path></svg>;
const CheckIcon = () => <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>;
const XIcon = () => <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>;
const UsersIcon = () => <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>;
const ShoppingBagIcon = () => <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"></path><line x1="3" y1="6" x2="21" y2="6"></line><path d="M16 10a4 4 0 0 1-8 0"></path></svg>;
const LogOutIcon = () => <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>;

interface Order {
    id: string;
    customerId: string;
    amount: number;
    status: string;
    createdAt: string;
}

interface Account {
    customerId: string;
    balance: number;
}

interface AdminPanelProps {
    onLogout: () => void;
}

export const AdminPanel = ({ onLogout }: AdminPanelProps): any => {
    const [activeTab, setActiveTab] = useState('orders' as 'orders' | 'accounts');
    const [orders, setOrders] = useState([] as Order[]);
    const [accounts, setAccounts] = useState([] as Account[]);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState(null as any);
    const [editingAccountId, setEditingAccountId] = useState(null as string | null);
    const [editingBalance, setEditingBalance] = useState('');

    // Fetch all orders
    const fetchAllOrders = async (): Promise<void> => {
        setLoading(true);
        try {
            const response = await fetch('/api/orders');
            if (response.ok) {
                const data = await response.json();
                console.log('Loaded orders:', data);
                setOrders(Array.isArray(data) ? data : []);
                setMessage({ type: 'success', text: `Загружено ${Array.isArray(data) ? data.length : 0} заказов` });
            } else {
                setMessage({ type: 'error', text: `Ошибка загрузки заказов: ${response.status}` });
            }
        } catch (error) {
            console.error('Orders fetch error:', error);
            setMessage({ type: 'error', text: 'Ошибка сети при загрузке заказов' });
        } finally {
            setLoading(false);
        }
    };

    // Fetch all accounts using the new bulk endpoint
    const fetchAllAccounts = async (): Promise<void> => {
        setLoading(true);
        try {
            console.log('Fetching all accounts from /api/payments/accounts');
            const response = await fetch('/api/payments/accounts');

            if (response.ok) {
                const data = await response.json();
                console.log('Loaded raw accounts:', data);

                // Backend returns list of { customerId, balance } objects
                const formattedAccounts = (Array.isArray(data) ? data : []).map((acc: any) => ({
                    customerId: acc.customerId || acc.CustomerId,
                    balance: typeof acc.balance === 'number' ? acc.balance : (typeof acc.Balance === 'number' ? acc.Balance : 0)
                }));

                setAccounts(formattedAccounts);
                setMessage({ type: 'success', text: `Загружено ${formattedAccounts.length} счетов` });
            } else {
                const errorText = await response.text();
                console.error(`Accounts fetch error: ${response.status}`, errorText);
                setMessage({ type: 'error', text: `Ошибка загрузки счетов: ${response.status}` });
            }
        } catch (error) {
            console.error('Accounts fetch error:', error);
            setMessage({ type: 'error', text: 'Ошибка сети при загрузке счетов' });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAllOrders();
        // Refresh orders every 3 seconds
        const interval = setInterval(fetchAllOrders, 3000);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        if (activeTab === 'accounts' && orders.length > 0) {
            fetchAllAccounts();
        } else if (activeTab === 'accounts' && orders.length === 0) {
            // If no orders but switching to accounts, still try to fetch
            setMessage({ type: 'error', text: 'Сначала загрузите список заказов' });
        }
    }, [activeTab, orders.length]);

    // Delete order
    const handleDeleteOrder = async (orderId: string): Promise<void> => {
        if (!window.confirm('Вы уверены, что хотите удалить этот заказ?')) {
            return;
        }

        try {
            const response = await fetch(`/api/orders/${orderId}`, {
                method: 'DELETE'
            });

            if (response.ok) {
                setOrders(prev => prev.filter(o => o.id !== orderId));
                setMessage({ type: 'success', text: 'Заказ удален' });
            } else {
                setMessage({ type: 'error', text: 'Ошибка удаления заказа' });
            }
        } catch (error) {
            setMessage({ type: 'error', text: 'Ошибка при удалении заказа' });
        }
    };

    // Start editing account
    const handleStartEditAccount = (account: Account): void => {
        setEditingAccountId(account.customerId);
        setEditingBalance(account.balance.toString());
    };

    // Save account balance
    const handleSaveAccount = async (): Promise<void> => {
        if (!editingAccountId) return;

        const newBalance = parseFloat(editingBalance);
        if (isNaN(newBalance) || newBalance < 0) {
            setMessage({ type: 'error', text: 'Введите корректное значение' });
            return;
        }

        try {
            const response = await fetch('/api/payments/set-balance', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ customerId: editingAccountId, balance: newBalance })
            });

            if (response.ok) {
                setAccounts(prev => prev.map(acc =>
                    acc.customerId === editingAccountId
                        ? { ...acc, balance: newBalance }
                        : acc
                ));
                setMessage({ type: 'success', text: 'Счет обновлен' });
                setEditingAccountId(null);
                setEditingBalance('');
            } else {
                setMessage({ type: 'error', text: 'Ошибка обновления счета' });
            }
        } catch (error) {
            setMessage({ type: 'error', text: 'Ошибка при обновлении счета' });
        }
    };

    // Delete account
    const handleDeleteAccount = async (customerId: string): Promise<void> => {
        if (!window.confirm(`Вы уверены, что хотите удалить счет пользователя ${customerId}?`)) {
            return;
        }

        try {
            const response = await fetch(`/api/payments/accounts/${encodeURIComponent(customerId)}`, {
                method: 'DELETE'
            });

            if (response.ok) {
                setAccounts(prev => prev.filter(acc => acc.customerId !== customerId));
                setMessage({ type: 'success', text: 'Счет удален' });
            } else {
                setMessage({ type: 'error', text: 'Ошибка удаления счета' });
            }
        } catch (error) {
            setMessage({ type: 'error', text: 'Ошибка при удалении счета' });
        }
    };

    return (
        <div className="fade-in">
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '2rem'
            }}>
                <h1 style={{ margin: 0, fontWeight: 700, fontSize: '2rem' }}>Панель администратора</h1>
                <button
                    onClick={onLogout}
                    className="btn-premium"
                    style={{
                        background: 'rgba(239, 68, 68, 0.1)',
                        border: '1px solid rgba(239, 68, 68, 0.2)',
                        boxShadow: 'none',
                        color: 'var(--error)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem'
                    }}
                >
                    <LogOutIcon />
                    Выйти
                </button>
            </div>

            {/* Tabs */}
            <div style={{
                display: 'flex',
                gap: '0.5rem',
                marginBottom: '2rem',
                borderBottom: '2px solid var(--glass-border)',
                paddingBottom: '1rem'
            }}>
                <button
                    onClick={() => setActiveTab('orders')}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.6rem',
                        background: activeTab === 'orders' ? 'var(--primary)' : 'transparent',
                        border: activeTab === 'orders' ? 'none' : '1px solid var(--glass-border)',
                        color: activeTab === 'orders' ? 'white' : 'var(--text-secondary)',
                        padding: '10px 24px',
                        borderRadius: 8,
                        cursor: 'pointer',
                        fontWeight: 600,
                        transition: 'all 0.3s',
                        boxShadow: activeTab === 'orders' ? '0 4px 15px var(--primary-glow)' : 'none'
                    }}
                >
                    <ShoppingBagIcon />
                    Все заказы ({orders.length})
                </button>
                <button
                    onClick={() => setActiveTab('accounts')}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.6rem',
                        background: activeTab === 'accounts' ? 'var(--primary)' : 'transparent',
                        border: activeTab === 'accounts' ? 'none' : '1px solid var(--glass-border)',
                        color: activeTab === 'accounts' ? 'white' : 'var(--text-secondary)',
                        padding: '10px 24px',
                        borderRadius: 8,
                        cursor: 'pointer',
                        fontWeight: 600,
                        transition: 'all 0.3s',
                        boxShadow: activeTab === 'accounts' ? '0 4px 15px var(--primary-glow)' : 'none'
                    }}
                >
                    <UsersIcon />
                    Счета ({accounts.length})
                </button>
                <button
                    onClick={fetchAllOrders}
                    style={{
                        background: 'transparent',
                        border: '1px solid var(--glass-border)',
                        color: 'var(--text-secondary)',
                        padding: '8px 16px',
                        borderRadius: 8,
                        cursor: 'pointer',
                        marginLeft: 'auto',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        transition: 'all 0.3s'
                    }}
                    disabled={loading}
                >
                    <RefreshCw size={16} />
                    Обновить
                </button>
            </div>

            {/* Message */}
            {message && (
                <div style={{
                    marginBottom: '1.5rem',
                    padding: '12px 16px',
                    borderRadius: 12,
                    background: message.type === 'error' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)',
                    color: message.type === 'error' ? 'var(--error)' : 'var(--success)',
                    border: `1px solid ${message.type === 'error' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(16, 185, 129, 0.2)'}`,
                    cursor: 'pointer'
                }} onClick={() => setMessage(null)}>
                    {message.text}
                </div>
            )}

            {/* Orders Tab */}
            {activeTab === 'orders' && (
                <div className="dashboard-panel">
                    <div className="panel-header">
                        <h3 className="panel-title">История всех заказов</h3>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.5rem' }}>
                            Всего заказов: <b>{orders.length}</b>
                        </p>
                    </div>

                    {orders.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                            <p>Заказов нет</p>
                        </div>
                    ) : (
                        <div style={{ overflowX: 'auto' }}>
                            <table className="orders-table">
                                <thead>
                                    <tr>
                                        <th>ID Заказа</th>
                                        <th>Клиент</th>
                                        <th>Сумма</th>
                                        <th>Статус</th>
                                        <th>Дата</th>
                                        <th>Действие</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {orders.map(order => (
                                        <tr key={order.id}>
                                            <td><code style={{ color: '#a5b4fc', fontSize: '0.85rem' }}>{order.id.slice(0, 12)}...</code></td>
                                            <td>{order.customerId}</td>
                                            <td style={{ fontWeight: 600 }}>{order.amount.toLocaleString()} ₽</td>
                                            <td>
                                                <span className={`badge-pill badge-${order.status.toLowerCase()}`}>
                                                    {order.status}
                                                </span>
                                            </td>
                                            <td style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                                                {new Date(order.createdAt).toLocaleDateString('ru-RU', {
                                                    year: 'numeric',
                                                    month: '2-digit',
                                                    day: '2-digit',
                                                    hour: '2-digit',
                                                    minute: '2-digit'
                                                })}
                                            </td>
                                            <td>
                                                <button
                                                    onClick={() => handleDeleteOrder(order.id)}
                                                    style={{
                                                        background: 'rgba(239, 68, 68, 0.1)',
                                                        border: '1px solid rgba(239, 68, 68, 0.2)',
                                                        color: 'var(--error)',
                                                        padding: '6px 12px',
                                                        borderRadius: 6,
                                                        cursor: 'pointer',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        gap: '0.4rem',
                                                        fontSize: '0.85rem',
                                                        transition: 'all 0.3s'
                                                    }}
                                                >
                                                    <TrashIcon />
                                                    Удалить
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}

            {/* Accounts Tab */}
            {activeTab === 'accounts' && (
                <div className="dashboard-panel">
                    <div className="panel-header">
                        <h3 className="panel-title">Управление счетами</h3>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.5rem' }}>
                            Всего счетов: <b>{accounts.length}</b>
                        </p>
                    </div>

                    {accounts.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                            <p>Счетов нет</p>
                        </div>
                    ) : (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
                            {accounts.map(account => (
                                <div
                                    key={account.customerId}
                                    style={{
                                        background: 'rgba(0, 0, 0, 0.3)',
                                        border: '1px solid var(--glass-border)',
                                        borderRadius: 16,
                                        padding: '1.5rem',
                                        transition: 'all 0.3s'
                                    }}
                                >
                                    <div style={{ marginBottom: '1rem' }}>
                                        <p style={{ margin: '0 0 0.5rem 0', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                                            ID Клиента
                                        </p>
                                        <p style={{ margin: 0, color: '#ddd6fe', fontWeight: 600, fontSize: '1rem' }}>
                                            {account.customerId}
                                        </p>
                                    </div>

                                    {editingAccountId === account.customerId ? (
                                        <div style={{ marginBottom: '1rem' }}>
                                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                                                Баланс (₽)
                                            </label>
                                            <input
                                                type="number"
                                                className="input-premium"
                                                value={editingBalance}
                                                onChange={(e) => setEditingBalance(e.target.value)}
                                                style={{ width: '100%', marginBottom: '0.75rem' }}
                                            />
                                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                <button
                                                    onClick={handleSaveAccount}
                                                    className="btn-premium"
                                                    style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', fontSize: '0.9rem' }}
                                                >
                                                    <CheckIcon />
                                                    Сохранить
                                                </button>
                                                <button
                                                    onClick={() => setEditingAccountId(null)}
                                                    style={{
                                                        background: 'rgba(239, 68, 68, 0.1)',
                                                        border: '1px solid rgba(239, 68, 68, 0.2)',
                                                        color: 'var(--error)',
                                                        padding: '10px 16px',
                                                        borderRadius: 8,
                                                        cursor: 'pointer',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        gap: '0.4rem',
                                                        fontSize: '0.9rem'
                                                    }}
                                                >
                                                    <XIcon />
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        <>
                                            <div style={{ marginBottom: '1rem', padding: '1rem', background: 'rgba(139, 92, 246, 0.1)', borderRadius: 12 }}>
                                                <p style={{ margin: '0 0 0.5rem 0', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                                                    Баланс
                                                </p>
                                                <p style={{ margin: 0, fontSize: '1.75rem', fontWeight: 800, color: '#10b981' }}>
                                                    {account.balance.toLocaleString()} ₽
                                                </p>
                                            </div>
                                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                <button
                                                    onClick={() => handleStartEditAccount(account)}
                                                    style={{
                                                        flex: 1,
                                                        background: 'rgba(139, 92, 246, 0.1)',
                                                        border: '1px solid var(--glass-border)',
                                                        color: 'var(--primary)',
                                                        padding: '10px 16px',
                                                        borderRadius: 8,
                                                        cursor: 'pointer',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        gap: '0.5rem',
                                                        fontWeight: 600,
                                                        transition: 'all 0.3s'
                                                    }}
                                                >
                                                    <EditIcon />
                                                    Редакт.
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteAccount(account.customerId)}
                                                    style={{
                                                        background: 'rgba(239, 68, 68, 0.1)',
                                                        border: '1px solid rgba(239, 68, 68, 0.2)',
                                                        color: 'var(--error)',
                                                        padding: '10px 16px',
                                                        borderRadius: 8,
                                                        cursor: 'pointer',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        transition: 'all 0.3s'
                                                    }}
                                                    title="Удалить счет"
                                                >
                                                    <TrashIcon />
                                                </button>
                                            </div>
                                        </>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};
