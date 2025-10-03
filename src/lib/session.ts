import type { SessionOptions } from "iron-session";
import { getIronSession } from "iron-session";
import { cookies } from "next/headers";

export type AppSession = {
    user?: { role: "admin" } | null;
};

export const sessionOptions: SessionOptions = {
    cookieName: "stm_session",
    password: process.env.SESSION_PASSWORD ?? "",
    cookieOptions: {
        secure: process.env.NODE_ENV === "production",
        httpOnly: true,
        sameSite: "lax",
        path: "/",
    },
};

export async function getSession() {
    const cookieStore = await cookies();
    return getIronSession<AppSession>(cookieStore, sessionOptions);
}


