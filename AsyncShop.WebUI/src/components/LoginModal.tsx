/*
 * Проект: SD-HW-AsyncShop-PrakhovDanil
 * Файл: LoginModal.tsx
 * Расположение: AsyncShop.WebUI/src/components
 * ============================================================================
 * Дисциплина: "Конструирование программного обеспечения"
 * Группа: БПИ246-1
 * Студент: Прахов Данил
 * Дата: 27.12.2024
 */

import React, { useState } from 'react';
import { LogIn } from 'react-feather';

interface LoginModalProps {
    isOpen: boolean;
    onClose: () => void;
    onLoginUser: (id: string) => void;
    onLoginAdmin: () => void;
}

export const LoginModal = ({ isOpen, onClose, onLoginUser, onLoginAdmin }: LoginModalProps): any => {
    const [adminUsername, setAdminUsername] = useState('');
    const [adminPassword, setAdminPassword] = useState('');
    const [userId, setUserId] = useState('');
    const [activeTab, setActiveTab] = useState('user' as 'user' | 'admin');
    const [error, setError] = useState('');

    const handleAdminLogin = (): void => {
        setError('');
        if (adminUsername === 'admin' && adminPassword === 'admin') {
            onLoginAdmin();
            setAdminUsername('');
            setAdminPassword('');
            onClose();
        } else {
            setError('Неверные учетные данные');
        }
    };

    const handleUserLogin = (): void => {
        setError('');
        if (userId.trim()) {
            onLoginUser(userId.trim());
            setUserId('');
            onClose();
        } else {
            setError('Введите ID пользователя');
        }
    };

    if (!isOpen) return null;

    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.7)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 3000,
            backdropFilter: 'blur(4px)'
        }}>
            <div style={{
                background: 'var(--glass-bg)',
                border: '1px solid var(--glass-border)',
                borderRadius: 20,
                padding: '2rem',
                maxWidth: '400px',
                width: '90%',
                boxShadow: '0 20px 60px rgba(0, 0, 0, 0.6)',
                backdropFilter: 'blur(10px)',
                position: 'relative'
            }}>
                {/* Close Button */}
                <button
                    onClick={onClose}
                    style={{
                        position: 'absolute',
                        top: '1rem',
                        right: '1rem',
                        background: 'none',
                        border: 'none',
                        color: 'var(--text-secondary)',
                        cursor: 'pointer',
                        padding: '4px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '24px'
                    }}
                >
                    ✕
                </button>

                {/* Header */}
                <h2 style={{
                    margin: '0 0 1.5rem 0',
                    fontSize: '1.5rem',
                    fontWeight: 700,
                    color: '#ddd6fe'
                }}>
                    Вход в систему
                </h2>

                {/* Tabs */}
                <div style={{
                    display: 'flex',
                    gap: '0.5rem',
                    marginBottom: '1.5rem',
                    background: 'rgba(139, 92, 246, 0.05)',
                    padding: '4px',
                    borderRadius: 12,
                    border: '1px solid var(--glass-border)'
                }}>
                    <button
                        onClick={() => {
                            setActiveTab('user');
                            setError('');
                        }}
                        style={{
                            flex: 1,
                            background: activeTab === 'user' ? 'var(--primary)' : 'transparent',
                            border: 'none',
                            color: activeTab === 'user' ? 'white' : 'var(--text-secondary)',
                            padding: '10px 16px',
                            borderRadius: 8,
                            cursor: 'pointer',
                            fontWeight: 500,
                            transition: 'all 0.3s',
                            boxShadow: activeTab === 'user' ? '0 4px 15px var(--primary-glow)' : 'none'
                        }}
                    >
                        User
                    </button>
                    <button
                        onClick={() => {
                            setActiveTab('admin');
                            setError('');
                        }}
                        style={{
                            flex: 1,
                            background: activeTab === 'admin' ? 'var(--primary)' : 'transparent',
                            border: 'none',
                            color: activeTab === 'admin' ? 'white' : 'var(--text-secondary)',
                            padding: '10px 16px',
                            borderRadius: 8,
                            cursor: 'pointer',
                            fontWeight: 500,
                            transition: 'all 0.3s',
                            boxShadow: activeTab === 'admin' ? '0 4px 15px var(--primary-glow)' : 'none'
                        }}
                    >
                        Admin
                    </button>
                </div>

                {/* User Login Form */}
                {activeTab === 'user' && (
                    <div className="fade-in">
                        <div style={{ marginBottom: '1.5rem' }}>
                            <label style={{
                                display: 'block',
                                marginBottom: '0.5rem',
                                fontSize: '0.9rem',
                                color: 'var(--text-secondary)'
                            }}>
                                Ваш ID
                            </label>
                            <input
                                type="text"
                                className="input-premium"
                                placeholder="Введите ваш ID"
                                value={userId}
                                onChange={(e) => setUserId(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && handleUserLogin()}
                                style={{ width: '100%' }}
                            />
                        </div>

                        {error && (
                            <div style={{
                                marginBottom: '1rem',
                                padding: '10px 12px',
                                background: 'rgba(239, 68, 68, 0.1)',
                                border: '1px solid rgba(239, 68, 68, 0.2)',
                                borderRadius: 8,
                                color: 'var(--error)',
                                fontSize: '0.85rem'
                            }}>
                                {error}
                            </div>
                        )}

                        <button
                            onClick={handleUserLogin}
                            className="btn-premium"
                            style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem' }}
                        >
                            <LogIn size={18} />
                            <span>Войти как User</span>
                        </button>
                    </div>
                )}

                {/* Admin Login Form */}
                {activeTab === 'admin' && (
                    <div className="fade-in">
                        <div style={{ marginBottom: '1rem' }}>
                            <label style={{
                                display: 'block',
                                marginBottom: '0.5rem',
                                fontSize: '0.9rem',
                                color: 'var(--text-secondary)'
                            }}>
                                Имя пользователя
                            </label>
                            <input
                                type="text"
                                className="input-premium"
                                placeholder="admin"
                                value={adminUsername}
                                onChange={(e) => setAdminUsername(e.target.value)}
                                style={{ width: '100%' }}
                            />
                        </div>

                        <div style={{ marginBottom: '1.5rem' }}>
                            <label style={{
                                display: 'block',
                                marginBottom: '0.5rem',
                                fontSize: '0.9rem',
                                color: 'var(--text-secondary)'
                            }}>
                                Пароль
                            </label>
                            <input
                                type="password"
                                className="input-premium"
                                placeholder="••••••••"
                                value={adminPassword}
                                onChange={(e) => setAdminPassword(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && handleAdminLogin()}
                                style={{ width: '100%' }}
                            />
                        </div>

                        {error && (
                            <div style={{
                                marginBottom: '1rem',
                                padding: '10px 12px',
                                background: 'rgba(239, 68, 68, 0.1)',
                                border: '1px solid rgba(239, 68, 68, 0.2)',
                                borderRadius: 8,
                                color: 'var(--error)',
                                fontSize: '0.85rem'
                            }}>
                                {error}
                            </div>
                        )}

                        <button
                            onClick={handleAdminLogin}
                            className="btn-premium"
                            style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem' }}
                        >
                            <LogIn size={18} />
                            <span>Войти как Admin</span>
                        </button>
                    </div>
                )}

                <p style={{
                    marginTop: '1.5rem',
                    fontSize: '0.85rem',
                    color: 'var(--text-muted)',
                    textAlign: 'center',
                    margin: '1.5rem 0 0 0'
                }}>
                    {activeTab === 'admin' ? 'Учетные данные: admin / admin' : 'Введите любой ID для входа'}
                </p>
            </div>
        </div>
    );
};
