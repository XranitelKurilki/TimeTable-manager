import { db } from "@/db/client";
import { rooms } from "@/db/schema";
import { asc, eq } from "drizzle-orm";
import { withAuth, checkRateLimit, getClientIP } from "@/lib/auth-middleware";
import { validateAndSanitize, roomSchema, sanitizeString } from "@/lib/validation";
import { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
    return withAuth(request, async (req) => {
        // Rate limiting
        const clientIP = getClientIP(req);
        if (!checkRateLimit(clientIP)) {
            return new Response(
                JSON.stringify({ error: "Too many requests" }),
                {
                    status: 429,
                    headers: { 'Content-Type': 'application/json' }
                }
            );
        }

        try {
            const rows = await db.select().from(rooms).orderBy(asc(rooms.name));

            // Парсим subjectRestrictions из JSON строки в массив
            const roomsWithParsedRestrictions = rows.map(room => ({
                ...room,
                subjectRestrictions: typeof room.subjectRestrictions === 'string'
                    ? JSON.parse(room.subjectRestrictions)
                    : room.subjectRestrictions
            }));

            return new Response(JSON.stringify(roomsWithParsedRestrictions), {
                headers: {
                    'Content-Type': 'application/json; charset=utf-8',
                    'Cache-Control': 'no-cache, no-store, must-revalidate',
                    'X-Content-Type-Options': 'nosniff',
                    'X-Frame-Options': 'DENY',
                    'X-XSS-Protection': '1; mode=block'
                },
            });
        } catch (error) {
            console.error("Error fetching rooms:", error);
            return new Response(
                JSON.stringify({ error: "Internal server error" }),
                {
                    status: 500,
                    headers: { 'Content-Type': 'application/json' }
                }
            );
        }
    });
}

export async function POST(request: NextRequest) {
    return withAuth(request, async (req) => {
        // Rate limiting
        const clientIP = getClientIP(req);
        if (!checkRateLimit(clientIP)) {
            return new Response(
                JSON.stringify({ error: "Too many requests" }),
                {
                    status: 429,
                    headers: { 'Content-Type': 'application/json' }
                }
            );
        }

        try {
            const body = await req.json();

            // Валидация входных данных
            const validation = validateAndSanitize(roomSchema, body);
            if (!validation.success) {
                return new Response(
                    JSON.stringify({ error: "Validation failed", details: validation.errors }),
                    {
                        status: 400,
                        headers: { 'Content-Type': 'application/json' }
                    }
                );
            }

            const { name, subjectRestrictions } = validation.data;

            // Дополнительная санитизация
            const sanitizedName = sanitizeString(name);

            // Проверка на уникальность
            const exists = await db.select().from(rooms).where(eq(rooms.name, sanitizedName));
            if (exists.length) {
                return new Response(
                    JSON.stringify({ error: "Room with this name already exists" }),
                    {
                        status: 409,
                        headers: { 'Content-Type': 'application/json' }
                    }
                );
            }

            const inserted = await db.insert(rooms).values({
                name: sanitizedName,
                subjectRestrictions: JSON.stringify(subjectRestrictions)
            }).returning();

            // Парсим subjectRestrictions из JSON строки в массив
            const roomWithParsedRestrictions = {
                ...inserted[0],
                subjectRestrictions: typeof inserted[0].subjectRestrictions === 'string'
                    ? JSON.parse(inserted[0].subjectRestrictions)
                    : inserted[0].subjectRestrictions
            };

            return new Response(JSON.stringify(roomWithParsedRestrictions), {
                status: 201,
                headers: {
                    'Content-Type': 'application/json',
                    'Cache-Control': 'no-cache, no-store, must-revalidate',
                    'X-Content-Type-Options': 'nosniff',
                    'X-Frame-Options': 'DENY',
                    'X-XSS-Protection': '1; mode=block'
                }
            });
        } catch (error) {
            console.error("Error creating room:", error);
            return new Response(
                JSON.stringify({ error: "Internal server error" }),
                {
                    status: 500,
                    headers: { 'Content-Type': 'application/json' }
                }
            );
        }
    });
}
