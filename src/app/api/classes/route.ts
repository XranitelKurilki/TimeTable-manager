import { db } from "@/db/client";
import { classes } from "@/db/schema";
import { asc, eq } from "drizzle-orm";
import { withAuth, checkRateLimit, getClientIP } from "@/lib/auth-middleware";
import { validateAndSanitize, classSchema, sanitizeString } from "@/lib/validation";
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
            const rows = await db.select().from(classes).orderBy(asc(classes.name));
            return new Response(JSON.stringify(rows), {
                headers: {
                    'Content-Type': 'application/json; charset=utf-8',
                    'Cache-Control': 'no-cache, no-store, must-revalidate',
                    'X-Content-Type-Options': 'nosniff',
                    'X-Frame-Options': 'DENY',
                    'X-XSS-Protection': '1; mode=block'
                },
            });
        } catch (error) {
            console.error("Error fetching classes:", error);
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
            const validation = validateAndSanitize(classSchema, body);
            if (!validation.success) {
                return new Response(
                    JSON.stringify({ error: "Validation failed", details: validation.errors }),
                    {
                        status: 400,
                        headers: { 'Content-Type': 'application/json' }
                    }
                );
            }

            const { name, shift } = validation.data;

            // Дополнительная санитизация
            const sanitizedName = sanitizeString(name);

            // Проверка на уникальность
            const exists = await db.select().from(classes).where(eq(classes.name, sanitizedName));
            if (exists.length) {
                return new Response(
                    JSON.stringify({ error: "Class with this name already exists" }),
                    {
                        status: 409,
                        headers: { 'Content-Type': 'application/json' }
                    }
                );
            }

            const inserted = await db.insert(classes).values({
                name: sanitizedName,
                shift
            }).returning();

            return new Response(JSON.stringify(inserted[0]), {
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
            console.error("Error creating class:", error);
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


