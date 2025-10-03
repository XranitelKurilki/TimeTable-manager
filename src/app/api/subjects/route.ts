import { db } from "@/db/client";
import { subjects } from "@/db/schema";
import { asc, eq } from "drizzle-orm";

export async function GET() {
    const rows = await db.select().from(subjects).orderBy(asc(subjects.name));
    return new Response(JSON.stringify(rows), {
        headers: {
            'Content-Type': 'application/json; charset=utf-8',
        },
    });
}

export async function POST(request: Request) {
    const body = await request.json();
    const name = typeof body?.name === "string" ? body.name.trim() : "";

    if (!name) return new Response("name required", { status: 400 });

    // unique by name
    const exists = await db.select().from(subjects).where(eq(subjects.name, name));
    if (exists.length) return new Response("exists", { status: 409 });

    const inserted = await db.insert(subjects).values({ name }).returning();
    return Response.json(inserted[0], { status: 201 });
}
