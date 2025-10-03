import { db } from "@/db/client";
import { teachers, teacherSubjects, teacherClasses, subjects, classes } from "@/db/schema";
import { asc, eq } from "drizzle-orm";
import { withAuth, checkRateLimit, getClientIP } from "@/lib/auth-middleware";
import { validateAndSanitize, teacherSchema, sanitizeString } from "@/lib/validation";
import { NextRequest, NextResponse } from "next/server";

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
            const teachersData = await db.select().from(teachers).orderBy(asc(teachers.fullName));

            const teachersWithData = await Promise.all(
                teachersData.map(async (teacher) => {
                    const [teacherSubjectsData, teacherClassesData] = await Promise.all([
                        db.select({
                            subjectId: teacherSubjects.subjectId,
                            subjectName: subjects.name,
                        })
                            .from(teacherSubjects)
                            .leftJoin(subjects, eq(teacherSubjects.subjectId, subjects.id))
                            .where(eq(teacherSubjects.teacherId, teacher.id)),

                        db.select({
                            classId: teacherClasses.classId,
                            className: classes.name,
                        })
                            .from(teacherClasses)
                            .leftJoin(classes, eq(teacherClasses.classId, classes.id))
                            .where(eq(teacherClasses.teacherId, teacher.id))
                    ]);

                    return {
                        ...teacher,
                        availability: typeof teacher.availability === 'string'
                            ? JSON.parse(teacher.availability)
                            : teacher.availability,
                        subjects: teacherSubjectsData
                            .filter(ts => ts.subjectId && ts.subjectName)
                            .map(ts => ({
                                id: ts.subjectId,
                                name: ts.subjectName
                            })),
                        classes: teacherClassesData
                            .filter(tc => tc.classId && tc.className)
                            .map(tc => ({
                                id: tc.classId,
                                name: tc.className
                            }))
                    };
                })
            );

            return NextResponse.json(teachersWithData, {
                headers: {
                    'Cache-Control': 'no-cache, no-store, must-revalidate',
                    'X-Content-Type-Options': 'nosniff',
                    'X-Frame-Options': 'DENY',
                    'X-XSS-Protection': '1; mode=block'
                },
            });
        } catch (error) {
            console.error("Error fetching teachers:", error);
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
            const validation = validateAndSanitize(teacherSchema, body);
            if (!validation.success) {
                return new Response(
                    JSON.stringify({ error: "Validation failed", details: validation.errors }),
                    {
                        status: 400,
                        headers: { 'Content-Type': 'application/json' }
                    }
                );
            }

            const { fullName, subjects, classes: teacherClasses, availability } = validation.data;

            // Дополнительная санитизация
            const sanitizedName = sanitizeString(fullName);

            const inserted = await db.insert(teachers).values({
                fullName: sanitizedName,
                availability: availability || []
            }).returning();

            const teacherId = inserted[0].id;

            // Добавляем предметы
            if (Array.isArray(subjects) && subjects.length > 0) {
                await db.insert(teacherSubjects).values(
                    subjects.map((subjectId: string) => ({
                        teacherId,
                        subjectId: Number(subjectId)
                    }))
                );
            }

            // Добавляем классы
            if (Array.isArray(teacherClasses) && teacherClasses.length > 0) {
                await db.insert(teacherClasses).values(
                    teacherClasses.map((classId: string) => ({
                        teacherId,
                        classId: Number(classId)
                    }))
                );
            }

            return NextResponse.json(inserted[0], {
                status: 201,
                headers: {
                    'Cache-Control': 'no-cache, no-store, must-revalidate',
                    'X-Content-Type-Options': 'nosniff',
                    'X-Frame-Options': 'DENY',
                    'X-XSS-Protection': '1; mode=block'
                }
            });
        } catch (error) {
            console.error("Error creating teacher:", error);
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