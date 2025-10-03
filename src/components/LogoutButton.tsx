"use client";

import { Button } from "@/components/ui/Button";

export function LogoutButton() {
    async function onClick() {
        await fetch("/api/logout", { method: "POST" });
        window.location.href = "/login";
    }
    return (
        <Button variant="secondary" onClick={onClick}>
            Выйти
        </Button>
    );
}


