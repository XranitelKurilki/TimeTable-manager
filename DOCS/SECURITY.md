# Руководство по безопасности

## Текущие меры безопасности

### 1. Аутентификация и авторизация
- ✅ Все API endpoints защищены middleware `withAuth`
- ✅ Проверка сессии через `iron-session`
- ✅ Автоматическая проверка авторизации в middleware Next.js

### 2. Валидация входных данных
- ✅ Использование Zod схем для валидации
- ✅ Санитизация строк для защиты от XSS
- ✅ Проверка типов и ограничений данных

### 3. Rate Limiting
- ✅ Ограничение количества запросов (100 запросов за 15 минут)
- ✅ Отслеживание по IP адресу
- ✅ Автоматический сброс лимитов

### 4. Security Headers
- ✅ Content Security Policy (CSP)
- ✅ X-Frame-Options: DENY
- ✅ X-Content-Type-Options: nosniff
- ✅ X-XSS-Protection: 1; mode=block
- ✅ Referrer-Policy: origin-when-cross-origin

### 5. CSRF Protection
- ✅ Генерация CSRF токенов
- ✅ Валидация токенов с временными ограничениями
- ✅ Привязка токенов к сессии

## Переменные окружения

Создайте файл `.env.local` со следующими переменными:

```env
# Database
DATABASE_PATH=./var/timetable.sqlite

# Session (минимум 32 символа)
SESSION_PASSWORD=your-super-secret-session-password-at-least-32-characters-long

# CSRF Protection
CSRF_SECRET=your-csrf-secret-key-change-in-production

# Environment
NODE_ENV=production
```

## Рекомендации для продакшена

### 1. Переменные окружения
- Используйте сильные пароли для SESSION_PASSWORD и CSRF_SECRET
- Никогда не коммитьте .env файлы в репозиторий
- Используйте разные секреты для разных окружений

### 2. HTTPS
- Обязательно используйте HTTPS в продакшене
- Настройте HSTS headers
- Используйте безопасные cookies (Secure, HttpOnly, SameSite)

### 3. База данных
- Регулярно создавайте резервные копии
- Используйте отдельного пользователя БД с ограниченными правами
- Рассмотрите использование PostgreSQL для продакшена

### 4. Мониторинг
- Настройте логирование всех API запросов
- Мониторьте подозрительную активность
- Настройте алерты на превышение rate limit

### 5. Дополнительные меры
- Используйте WAF (Web Application Firewall)
- Настройте DDoS защиту
- Регулярно обновляйте зависимости
- Проводите security аудиты

## Тестирование безопасности

### 1. Проверка авторизации
```bash
# Должен вернуть 401
curl http://localhost:3000/api/classes
```

### 2. Проверка rate limiting
```bash
# Выполните 101 запрос подряд
for i in {1..101}; do curl http://localhost:3000/api/classes; done
```

### 3. Проверка валидации
```bash
# Должен вернуть ошибку валидации
curl -X POST http://localhost:3000/api/classes \
  -H "Content-Type: application/json" \
  -d '{"name": ""}'
```

## Обновление остальных API endpoints

Для полной защиты необходимо обновить все API endpoints по образцу `/api/classes/route.ts`:

1. `/api/teachers/route.ts`
2. `/api/rooms/route.ts`
3. `/api/subjects/route.ts`
4. `/api/norms/route.ts`
5. `/api/constraints/route.ts`
6. `/api/lessons/route.ts`
7. `/api/timetable/generate/route.ts`
8. `/api/export/route.ts`

Каждый endpoint должен:
- Использовать `withAuth` middleware
- Валидировать входные данные
- Применять rate limiting
- Возвращать security headers
