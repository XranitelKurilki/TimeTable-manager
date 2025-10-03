import { db } from "@/db/client";
import { classSubjectNorms, classes, subjects } from "@/db/schema";
import { eq, and } from "drizzle-orm";

export async function GET() {
    const rows = await db
        .select({
            id: classSubjectNorms.id,
            classId: classSubjectNorms.classId,
            subjectId: classSubjectNorms.subjectId,
            hoursPerWeek: classSubjectNorms.hoursPerWeek,
            className: classes.name,
            subjectName: subjects.name,
        })
        .from(classSubjectNorms)
        .leftJoin(classes, eq(classSubjectNorms.classId, classes.id))
        .leftJoin(subjects, eq(classSubjectNorms.subjectId, subjects.id));

    return Response.json(rows);
}

export async function POST(request: Request) {
    const body = await request.json();
    const { classId, subjectId, hoursPerWeek } = body;

    if (!classId || !subjectId || !hoursPerWeek) {
        return new Response("classId, subjectId, hoursPerWeek required", { status: 400 });
    }

    // Check if norm already exists
    const existing = await db
        .select()
        .from(classSubjectNorms)
        .where(and(
            eq(classSubjectNorms.classId, Number(classId)),
            eq(classSubjectNorms.subjectId, Number(subjectId))
        ));

    if (existing.length > 0) {
        return new Response("Norm already exists", { status: 409 });
    }

    const newNorm = await db.insert(classSubjectNorms).values({
        classId: Number(classId),
        subjectId: Number(subjectId),
        hoursPerWeek: Number(hoursPerWeek),
    }).returning();

    return Response.json(newNorm[0]);
}

export async function PUT(request: Request) {
    const body = await request.json();
    const { id, hoursPerWeek } = body;

    if (!id || !hoursPerWeek) {
        return new Response("id, hoursPerWeek required", { status: 400 });
    }

    const updated = await db
        .update(classSubjectNorms)
        .set({ hoursPerWeek: Number(hoursPerWeek) })
        .where(eq(classSubjectNorms.id, Number(id)))
        .returning();

    if (updated.length === 0) {
        return new Response("Norm not found", { status: 404 });
    }

    return Response.json(updated[0]);
}

export async function DELETE(request: Request) {
    const url = new URL(request.url);
    const id = url.searchParams.get("id");

    if (!id) {
        return new Response("id required", { status: 400 });
    }

    const deleted = await db
        .delete(classSubjectNorms)
        .where(eq(classSubjectNorms.id, Number(id)))
        .returning();

    if (deleted.length === 0) {
        return new Response("Norm not found", { status: 404 });
    }

    return Response.json({ ok: true });
}
