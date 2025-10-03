// Утилиты для работы с CSRF токенами на клиенте

let csrfToken: string | null = null;

// Получаем CSRF токен с сервера
export async function getCSRFToken(): Promise<string> {
    if (csrfToken) {
        return csrfToken;
    }

    try {
        const response = await fetch('/api/csrf', {
            method: 'GET',
            credentials: 'include', // Включаем cookies
        });

        if (!response.ok) {
            throw new Error('Failed to get CSRF token');
        }

        const data = await response.json();
        csrfToken = data.csrfToken;
        return csrfToken;
    } catch (error) {
        console.error('Error getting CSRF token:', error);
        throw error;
    }
}

// Сбрасываем CSRF токен (например, при выходе)
export function clearCSRFToken(): void {
    csrfToken = null;
}

// Создаем заголовки для запросов с CSRF токеном
export async function getSecureHeaders(): Promise<HeadersInit> {
    const token = await getCSRFToken();

    return {
        'Content-Type': 'application/json',
        'X-CSRF-Token': token,
    };
}

// Обертка для fetch с автоматическим добавлением CSRF токена
export async function secureFetch(url: string, options: RequestInit = {}): Promise<Response> {
    const headers = await getSecureHeaders();

    const secureOptions: RequestInit = {
        ...options,
        credentials: 'include', // Включаем cookies
        headers: {
            ...headers,
            ...options.headers,
        },
    };

    return fetch(url, secureOptions);
}
