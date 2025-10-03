"use client";

import { useState, useTransition } from "react";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useRouter } from "next/navigation";

export default function LoginPage() {
    const router = useRouter();
    const [password, setPassword] = useState("");
    const [isPending, startTransition] = useTransition();
    const [error, setError] = useState<string | null>(null);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setError(null);
        startTransition(async () => {
            const res = await fetch("/api/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ password }),
            });
            if (res.ok) {
                router.replace("/");
            } else {
                const text = await res.text();
                setError(text || "Ошибка авторизации");
            }
        });
    }

    return (
        <div className="flex min-h-dvh items-center justify-center p-6">
            <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-4 rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
                <h1 className="text-xl font-semibold text-gray-900 dark:text-gray-100">Вход администратора</h1>
                <Input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Пароль"
                />
                {error ? <p className="text-sm text-red-600 dark:text-red-400">{error}</p> : null}
                <Button type="submit" disabled={isPending} className="w-full">
                    Войти
                </Button>
            </form>
        </div>
    );
}


