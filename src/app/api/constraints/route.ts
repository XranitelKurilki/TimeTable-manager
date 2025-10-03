import { db } from "@/db/client";
import { constraintsTable } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET() {
    const rows = await db.select().from(constraintsTable);
    const constraints: Record<string, any> = {};

    for (const row of rows) {
        constraints[row.key] = row.value;
    }

    return Response.json(constraints);
}

export async function POST(request: Request) {
    const body = await request.json();
    const { key, value } = body;

    if (!key || typeof key !== "string") {
        return new Response("key required", { status: 400 });
    }

    // Upsert constraint
    const existing = await db.select().from(constraintsTable).where(eq(constraintsTable.key, key));

    if (existing.length > 0) {
        await db.update(constraintsTable)
            .set({ value: JSON.stringify(value) })
            .where(eq(constraintsTable.key, key));
    } else {
        await db.insert(constraintsTable).values({
            key,
            value: JSON.stringify(value)
        });
    }

    return Response.json({ ok: true });
}
