import { db } from "@/db/client";
import { classes } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const body = await request.json();
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const subjectNorms = body?.subjectNorms;

    const updateData: any = {};
    if (name) updateData.name = name;
    if (body?.shift && ["first", "second"].includes(body.shift)) updateData.shift = body.shift;

    if (Object.keys(updateData).length === 0) return new Response("name or shift required", { status: 400 });

    const updated = await db.update(classes).set(updateData).where(eq(classes.id, Number(id))).returning();
    if (!updated.length) return new Response("not found", { status: 404 });
    return Response.json(updated[0]);
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const deleted = await db.delete(classes).where(eq(classes.id, Number(id))).returning();
    if (!deleted.length) return new Response("not found", { status: 404 });
    return Response.json({ ok: true });
}


