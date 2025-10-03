import { db } from "@/db/client";
import { subjects } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const body = await request.json();
    const name = typeof body?.name === "string" ? body.name.trim() : "";

    if (!name) return new Response("name required", { status: 400 });

    const updated = await db.update(subjects).set({ name }).where(eq(subjects.id, Number(id))).returning();
    if (!updated.length) return new Response("not found", { status: 404 });
    return Response.json(updated[0]);
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const deleted = await db.delete(subjects).where(eq(subjects.id, Number(id))).returning();
    if (!deleted.length) return new Response("not found", { status: 404 });
    return Response.json({ ok: true });
}
