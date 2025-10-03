import { db } from "@/db/client";
import { rooms } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const body = await request.json();
    const { subjectRestrictions } = body;

    if (!Array.isArray(subjectRestrictions)) {
        return new Response("subjectRestrictions must be array", { status: 400 });
    }

    const updated = await db.update(rooms).set({
        subjectRestrictions: JSON.stringify(subjectRestrictions)
    }).where(eq(rooms.id, Number(id))).returning();

    if (!updated.length) return new Response("not found", { status: 404 });

    // Парсим subjectRestrictions из JSON строки в массив
    const roomWithParsedRestrictions = {
        ...updated[0],
        subjectRestrictions: typeof updated[0].subjectRestrictions === 'string'
            ? JSON.parse(updated[0].subjectRestrictions)
            : updated[0].subjectRestrictions
    };

    return Response.json(roomWithParsedRestrictions);
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const deleted = await db.delete(rooms).where(eq(rooms.id, Number(id))).returning();
    if (!deleted.length) return new Response("not found", { status: 404 });
    return Response.json({ ok: true });
}