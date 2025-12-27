/*
 * Проект: SD-HW-AsyncShop-PrakhovDanil
 * Файл: main.tsx
 * Расположение: AsyncShop.WebUI/src
 * ============================================================================
 * Дисциплина: "Конструирование программного обеспечения"
 * Группа: БПИ246-1
 * Студент: Прахов Данил
 * Дата: 26.12.2024
 */

import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';
import './index.css';

const StrictMode = (React as any).StrictMode || ((props: any) => props.children);

ReactDOM.createRoot(document.getElementById('root')!).render(
    React.createElement(StrictMode, {},
        React.createElement(App)
    )
);
