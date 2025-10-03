import { getSession } from "@/lib/session";

export async function POST(request: Request) {
    const { password } = await request.json();

    const expected = process.env.ADMIN_PASSWORD ?? "";
    if (!expected) {
        return new Response("Server not configured", { status: 500 });
    }

    if (typeof password !== "string" || password.length === 0) {
        return new Response("Bad request", { status: 400 });
    }

    if (password !== expected) {
        return new Response("Unauthorized", { status: 401 });
    }

    const session = await getSession();
    session.user = { role: "admin" };
    await session.save();

    return Response.json({ ok: true });
}


