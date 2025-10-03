import { db } from "@/db/client";
import { lessons, classes, teachers, rooms } from "@/db/schema";
import { eq } from "drizzle-orm";
import { withAuth, checkRateLimit, getClientIP } from "@/lib/auth-middleware";
import { validateAndSanitize, lessonSchema, sanitizeString, validateId } from "@/lib/validation";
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
            const allLessons = await db
                .select({
                    id: lessons.id,
                    classId: lessons.classId,
                    teacherId: lessons.teacherId,
                    roomId: lessons.roomId,
                    subject: lessons.subject,
                    dayOfWeek: lessons.dayOfWeek,
                    lessonIndex: lessons.lessonIndex,
                    className: classes.name,
                    teacherName: teachers.fullName,
                    roomName: rooms.name,
                })
                .from(lessons)
                .leftJoin(classes, eq(lessons.classId, classes.id))
                .leftJoin(teachers, eq(lessons.teacherId, teachers.id))
                .leftJoin(rooms, eq(lessons.roomId, rooms.id));

            return new Response(JSON.stringify(allLessons), {
                headers: {
                    'Content-Type': 'application/json; charset=utf-8',
                    'Cache-Control': 'no-cache, no-store, must-revalidate',
                    'X-Content-Type-Options': 'nosniff',
                    'X-Frame-Options': 'DENY',
                    'X-XSS-Protection': '1; mode=block'
                },
            });
        } catch (error) {
            console.error("Error fetching lessons:", error);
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
            const validation = validateAndSanitize(lessonSchema, body);
            if (!validation.success) {
                return new Response(
                    JSON.stringify({ error: "Validation failed", details: validation.errors }),
                    {
                        status: 400,
                        headers: { 'Content-Type': 'application/json' }
                    }
                );
            }

            const { classId, teacherId, roomId, subject, dayOfWeek, lessonIndex } = validation.data;

            // Дополнительная санитизация
            const sanitizedSubject = sanitizeString(subject);

            const newLesson = await db.insert(lessons).values({
                classId: Number(classId),
                teacherId: Number(teacherId),
                roomId: Number(roomId),
                subject: sanitizedSubject,
                dayOfWeek: Number(dayOfWeek),
                lessonIndex: Number(lessonIndex),
            }).returning();

            return new Response(JSON.stringify(newLesson[0]), {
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
            console.error("Error creating lesson:", error);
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

export async function PUT(request: NextRequest) {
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
            const { id, ...updateData } = body;

            // Валидация ID
            const lessonId = validateId(id);
            if (!lessonId) {
                return new Response(
                    JSON.stringify({ error: "Invalid lesson ID" }),
                    {
                        status: 400,
                        headers: { 'Content-Type': 'application/json' }
                    }
                );
            }

            // Валидация данных для обновления
            const validation = validateAndSanitize(lessonSchema.partial(), updateData);
            if (!validation.success) {
                return new Response(
                    JSON.stringify({ error: "Validation failed", details: validation.errors }),
                    {
                        status: 400,
                        headers: { 'Content-Type': 'application/json' }
                    }
                );
            }

            const sanitizedData: any = {};
            if (updateData.classId !== undefined) sanitizedData.classId = Number(updateData.classId);
            if (updateData.teacherId !== undefined) sanitizedData.teacherId = Number(updateData.teacherId);
            if (updateData.roomId !== undefined) sanitizedData.roomId = Number(updateData.roomId);
            if (updateData.subject !== undefined) sanitizedData.subject = sanitizeString(updateData.subject);
            if (updateData.dayOfWeek !== undefined) sanitizedData.dayOfWeek = Number(updateData.dayOfWeek);
            if (updateData.lessonIndex !== undefined) sanitizedData.lessonIndex = Number(updateData.lessonIndex);

            const updated = await db.update(lessons)
                .set(sanitizedData)
                .where(eq(lessons.id, lessonId))
                .returning();

            if (updated.length === 0) {
                return new Response(
                    JSON.stringify({ error: "Lesson not found" }),
                    {
                        status: 404,
                        headers: { 'Content-Type': 'application/json' }
                    }
                );
            }

            return new Response(JSON.stringify(updated[0]), {
                headers: {
                    'Content-Type': 'application/json',
                    'Cache-Control': 'no-cache, no-store, must-revalidate',
                    'X-Content-Type-Options': 'nosniff',
                    'X-Frame-Options': 'DENY',
                    'X-XSS-Protection': '1; mode=block'
                }
            });
        } catch (error) {
            console.error("Error updating lesson:", error);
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

export async function DELETE(request: NextRequest) {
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
            const url = new URL(req.url);
            const id = url.searchParams.get("id");

            // Валидация ID
            const lessonId = validateId(id);
            if (!lessonId) {
                return new Response(
                    JSON.stringify({ error: "Invalid lesson ID" }),
                    {
                        status: 400,
                        headers: { 'Content-Type': 'application/json' }
                    }
                );
            }

            const deleted = await db.delete(lessons)
                .where(eq(lessons.id, lessonId))
                .returning();

            if (deleted.length === 0) {
                return new Response(
                    JSON.stringify({ error: "Lesson not found" }),
                    {
                        status: 404,
                        headers: { 'Content-Type': 'application/json' }
                    }
                );
            }

            return new Response(JSON.stringify({ ok: true }), {
                headers: {
                    'Content-Type': 'application/json',
                    'Cache-Control': 'no-cache, no-store, must-revalidate',
                    'X-Content-Type-Options': 'nosniff',
                    'X-Frame-Options': 'DENY',
                    'X-XSS-Protection': '1; mode=block'
                }
            });
        } catch (error) {
            console.error("Error deleting lesson:", error);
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
