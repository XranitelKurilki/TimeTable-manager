import { db } from "@/db/client";
import { teachers, teacherSubjects, teacherClasses } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const body = await request.json();
    const { fullName, subjectIds, classIds } = body;

    const updateData: any = {};
    if (fullName && typeof fullName === "string") {
        updateData.fullName = fullName.trim();
    }

    if (Object.keys(updateData).length > 0) {
        await db.update(teachers).set(updateData).where(eq(teachers.id, Number(id)));
    }

    // Обновляем предметы
    if (Array.isArray(subjectIds)) {
        // Удаляем старые связи
        await db.delete(teacherSubjects).where(eq(teacherSubjects.teacherId, Number(id)));

        // Добавляем новые
        if (subjectIds.length > 0) {
            await db.insert(teacherSubjects).values(
                subjectIds.map((subjectId: number) => ({
                    teacherId: Number(id),
                    subjectId
                }))
            );
        }
    }

    // Обновляем классы
    if (Array.isArray(classIds)) {
        // Удаляем старые связи
        await db.delete(teacherClasses).where(eq(teacherClasses.teacherId, Number(id)));

        // Добавляем новые
        if (classIds.length > 0) {
            await db.insert(teacherClasses).values(
                classIds.map((classId: number) => ({
                    teacherId: Number(id),
                    classId
                }))
            );
        }
    }

    return Response.json({ ok: true });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const deleted = await db.delete(teachers).where(eq(teachers.id, Number(id))).returning();
    if (!deleted.length) return new Response("not found", { status: 404 });
    return Response.json({ ok: true });
}