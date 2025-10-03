import { randomBytes, createHmac } from 'crypto';

// Секретный ключ для CSRF (в продакшене должен быть в переменных окружения)
const CSRF_SECRET = process.env.CSRF_SECRET || 'your-csrf-secret-key-change-in-production';

// Генерируем CSRF токен
export function generateCSRFToken(sessionId: string): string {
    const timestamp = Date.now().toString();
    const random = randomBytes(16).toString('hex');
    const data = `${sessionId}:${timestamp}:${random}`;

    const hmac = createHmac('sha256', CSRF_SECRET);
    hmac.update(data);
    const signature = hmac.digest('hex');

    return `${data}:${signature}`;
}

// Проверяем CSRF токен
export function validateCSRFToken(token: string, sessionId: string): boolean {
    try {
        const parts = token.split(':');
        if (parts.length !== 4) return false;

        const [tokenSessionId, timestamp, random, signature] = parts;

        // Проверяем, что токен принадлежит текущей сессии
        if (tokenSessionId !== sessionId) return false;

        // Проверяем подпись
        const data = `${tokenSessionId}:${timestamp}:${random}`;
        const hmac = createHmac('sha256', CSRF_SECRET);
        hmac.update(data);
        const expectedSignature = hmac.digest('hex');

        if (signature !== expectedSignature) return false;

        // Проверяем, что токен не старше 1 часа
        const tokenTime = parseInt(timestamp, 10);
        const now = Date.now();
        const maxAge = 60 * 60 * 1000; // 1 час

        return (now - tokenTime) <= maxAge;
    } catch (error) {
        console.error('CSRF validation error:', error);
        return false;
    }
}

// Middleware для проверки CSRF токена
export function requireCSRF(request: Request, sessionId: string): boolean {
    const csrfToken = request.headers.get('x-csrf-token');

    if (!csrfToken) {
        return false;
    }

    return validateCSRFToken(csrfToken, sessionId);
}
