import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { generateCSRFToken } from "@/lib/csrf";

export async function GET(request: NextRequest) {
    try {
        const session = await getSession(request);

        if (!session || !session.isLoggedIn) {
            return new NextResponse(
                JSON.stringify({ error: "Unauthorized" }),
                {
                    status: 401,
                    headers: { 'Content-Type': 'application/json' }
                }
            );
        }

        // Генерируем CSRF токен для текущей сессии
        const csrfToken = generateCSRFToken(session.id || 'default');

        return NextResponse.json({ csrfToken });
    } catch (error) {
        console.error("CSRF token generation error:", error);
        return new NextResponse(
            JSON.stringify({ error: "Internal server error" }),
            {
                status: 500,
                headers: { 'Content-Type': 'application/json' }
            }
        );
    }
}
