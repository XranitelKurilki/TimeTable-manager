import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";

export async function withAuth(
    request: NextRequest,
    handler: (request: NextRequest) => Promise<NextResponse>
): Promise<NextResponse> {
    try {
        const session = await getSession(request);

        if (!session || !session.isLoggedIn) {
            return new NextResponse(
                JSON.stringify({ error: "Unauthorized" }),
                {
                    status: 401,
                    headers: {
                        'Content-Type': 'application/json',
                        'WWW-Authenticate': 'Bearer'
                    }
                }
            );
        }

        return await handler(request);
    } catch (error) {
        console.error("Auth middleware error:", error);
        return new NextResponse(
            JSON.stringify({ error: "Internal server error" }),
            {
                status: 500,
                headers: { 'Content-Type': 'application/json' }
            }
        );
    }
}

// Middleware для проверки CSRF токена
export function validateCSRF(request: NextRequest): boolean {
    const csrfToken = request.headers.get('x-csrf-token');
    const session = request.headers.get('x-session-token');

    // Простая проверка CSRF (в продакшене нужно использовать более сложную логику)
    return csrfToken === session;
}

// Middleware для rate limiting (простая реализация)
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT_WINDOW = 15 * 60 * 1000; // 15 минут
const RATE_LIMIT_MAX_REQUESTS = 100; // максимум 100 запросов за 15 минут

export function checkRateLimit(ip: string): boolean {
    const now = Date.now();
    const key = ip;

    const current = rateLimitMap.get(key);

    if (!current || now > current.resetTime) {
        rateLimitMap.set(key, { count: 1, resetTime: now + RATE_LIMIT_WINDOW });
        return true;
    }

    if (current.count >= RATE_LIMIT_MAX_REQUESTS) {
        return false;
    }

    current.count++;
    return true;
}

// Функция для получения IP адреса
export function getClientIP(request: NextRequest): string {
    const forwarded = request.headers.get('x-forwarded-for');
    const realIP = request.headers.get('x-real-ip');

    if (forwarded) {
        return forwarded.split(',')[0].trim();
    }

    if (realIP) {
        return realIP;
    }

    return request.ip || 'unknown';
}
