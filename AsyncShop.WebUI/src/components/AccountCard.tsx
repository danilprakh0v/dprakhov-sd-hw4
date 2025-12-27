/*
 * Проект: SD-HW-AsyncShop-PrakhovDanil
 * Файл: AccountCard.tsx
 * Расположение: AsyncShop.WebUI/src/components
 * ============================================================================
 * Дисциплина: "Конструирование программного обеспечения"
 * Группа: БПИ246-1
 * Студент: Прахов Данил
 * Дата: 26.12.2024
 */

import React, { useState, useEffect } from 'react';
import { CreditCard, RefreshCw, PlusCircle, LogIn, LogOut } from 'react-feather';
import { Account } from '../types';

interface AccountCardProps {
    customerId: string | null;
    onLogin: (id: string) => void;
    onLogout: () => void;
}

export const AccountCard = ({ customerId: customerId, onLogin: onLogin, onLogout: onLogout }: AccountCardProps): any => {
    const [account, setAccount] = useState(null as Account | null);
    const [loading, setLoading] = useState(false);
    const [depositAmount, setDepositAmount] = useState('');
    const [loginId, setLoginId] = useState('');
    const [message, setMessage] = useState(null as any);

    const fetchBalance = async (): Promise<void> => {
        if (!customerId) return;
        setLoading(true);
        try {
            console.log(`Fetching balance for customer: ${customerId}`);
            const res = await fetch(`/api/payments/balance?customerId=${customerId}`);
            console.log(`Balance response status: ${res.status}`);

            if (res.ok) {
                const data = await res.json();
                console.log(`Balance data received:`, data);

                // Handle both primitive and object responses for backward compatibility
                const balance = typeof data === 'number' ? data : data?.balance;

                if (typeof balance === 'number') {
                    setAccount({ customerId, balance });
                    console.log(`Account state updated for ${customerId}: ${balance}`);
                } else {
                    console.error('Account data format error:', data);
                    setMessage({ type: 'error', text: 'Ошибка формата данных баланса' });
                }
            } else {
                const errorText = await res.text();
                console.error(`Balance fetch failed (${res.status}):`, errorText);
                setMessage({ type: 'error', text: `Ошибка: ${res.status}` });
            }
        } catch (err: any) {
            console.error('Fetch balance exception:', err);
            setMessage({ type: 'error', text: `Ошибка сети: ${err.message || 'неизвестная ошибка'}` });
        } finally {
            setLoading(false);
        }
    };

    const handleDeposit = async (): Promise<void> => {
        if (!customerId) return;
        const amount = parseFloat(depositAmount);
        if (isNaN(amount) || amount <= 0) {
            setMessage({ type: 'error', text: 'Введите корректную сумму' });
            return;
        }

        try {
            console.log(`Depositing ${amount} to ${customerId}`);
            const res = await fetch('/api/payments/deposit', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ customerId, amount })
            });

            console.log(`Deposit response status: ${res.status}`);
            if (res.ok) {
                const data = await res.json();
                console.log(`Deposit response data:`, data);

                const balance = typeof data === 'number' ? data : data?.balance;

                if (typeof balance === 'number') {
                    setAccount((prev: Account | null) => prev ? { ...prev, balance } : { customerId, balance });
                    setMessage({ type: 'success', text: `Счет пополнен на ${amount.toLocaleString()} ₽` });
                    setDepositAmount('');
                } else {
                    console.error('Deposit data format error:', data);
                    setMessage({ type: 'error', text: `Ошибка формата данных` });
                }
            } else {
                const errorText = await res.text();
                console.error(`Deposit failed (${res.status}):`, errorText);
                setMessage({ type: 'error', text: `Ошибка: ${res.status}` });
            }
        } catch (err: any) {
            console.error('Deposit exception:', err);
            setMessage({ type: 'error', text: `Ошибка сети: ${err.message || 'неизвестная ошибка'}` });
        }
    };

    const handleLoginSubmit = (e: any): void => {
        e.preventDefault();
        if (loginId.trim()) {
            onLogin(loginId.trim());
        }
    };

    useEffect((): any => {
        if (customerId) {
            fetchBalance();
            setMessage(null);
        } else {
            setAccount(null);
        }
    }, [customerId]);

    // --- Рендер формы входа ---
    if (!customerId) {
        return (
            <div className="dashboard-panel fade-in">
                <div className="panel-header">
                    <h3 className="panel-title">Вход в личный кабинет</h3>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.5rem' }}>
                        Введите ваш идентификатор для доступа к кошельку и заказам
                    </p>
                </div>
                <form onSubmit={handleLoginSubmit}>
                    <div style={{ marginBottom: '1.5rem' }}>
                        <input
                            type="text"
                            className="input-premium"
                            placeholder="Ваш ID"
                            value={loginId}
                            onChange={(e: any) => setLoginId(e.target.value)}
                            required
                        />
                    </div>
                    <button type="submit" className="btn-premium" style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem' }}>
                        <LogIn size={20} />
                        <span>Войти в систему</span>
                    </button>
                </form>
            </div>
        );
    }

    // --- Рендер карточки аккаунта ---
    return (
        <div className="dashboard-panel fade-in">
            <div className="panel-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', paddingRight: '0.5rem' }}>
                <div>
                    <h3 className="panel-title">Мой Кошелек</h3>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>ID: {customerId}</p>
                </div>
                <button
                    className="btn-premium"
                    style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', boxShadow: 'none', padding: '8px', color: 'var(--error)' }}
                    onClick={onLogout}
                    title="Выйти"
                >
                    <LogOut size={18} />
                </button>
            </div>

            <div className="account-info-grid">
                {/* Карточка баланса */}
                <div className="balance-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <span style={{ color: '#a5b4fc', fontSize: '0.9rem', fontWeight: 500 }}>Доступный Баланс</span>
                        <button
                            onClick={fetchBalance}
                            disabled={loading}
                            style={{ background: 'none', border: 'none', color: '#a5b4fc', cursor: 'pointer', padding: 4 }}
                        >
                            <RefreshCw size={18} className={loading ? 'spin' : ''} />
                        </button>
                    </div>

                    <div style={{ fontSize: '2.5rem', fontWeight: 800, color: '#fff', textShadow: '0 4px 12px rgba(0,0,0,0.3)' }}>
                        {account && typeof account.balance === 'number' ? account.balance.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : '0'}
                        <span style={{ fontSize: '2rem', fontWeight: 500, color: '#fff' }}> ₽</span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', opacity: 0.6 }}>
                        <CreditCard size={14} />
                        <span style={{ fontSize: '0.75rem', letterSpacing: '2px' }}>•••• •••• •••• 9999</span>
                    </div>
                </div>

                {/* Форма пополнения */}
                <div style={{ marginTop: '1rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.75rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Пополнить баланс</label>
                    <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                        <div style={{ flex: 1 }}>
                            <input
                                type="number"
                                className="input-premium"
                                placeholder="Сумма"
                                value={depositAmount}
                                onChange={(e: any) => setDepositAmount(e.target.value)}
                            />
                        </div>
                        <button
                            className="btn-premium"
                            onClick={handleDeposit}
                            disabled={!depositAmount || loading}
                            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0 }}
                        >
                            <PlusCircle size={18} />
                            <span>Пополнить</span>
                        </button>
                    </div>
                </div>

                {/* Сообщения об ошибках/успехе */}
                {message && (
                    <div style={{
                        marginTop: '1rem',
                        padding: '12px',
                        borderRadius: '8px',
                        fontSize: '0.9rem',
                        background: message.type === 'error' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)',
                        color: message.type === 'error' ? 'var(--error)' : 'var(--success)',
                        border: `1px solid ${message.type === 'error' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(16, 185, 129, 0.2)'}`
                    }}>
                        {message.text}
                    </div>
                )}
            </div>
        </div>
    );
};