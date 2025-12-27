#!/bin/bash
# Инструкция по установке зависимостей для проекта

# Если Node.js не установлен, установите его сначала через Homebrew:
# brew install node

# После установки Node.js выполните следующую команду в директории AsyncShop.WebUI:
cd AsyncShop.WebUI
npm install

# Для запуска dev-сервера:
npm run dev

# Для сборки проекта:
npm run build
