"use client";

import { useTheme } from "next-themes";
import { Sun, Moon } from "lucide-react";
import { useEffect, useState } from "react";
import { forceApplyTheme } from "@/lib/force-refresh";

export function ThemeToggle() {
    const { theme, setTheme } = useTheme();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) {
        return (
            <button className="inline-flex h-9 w-9 items-center justify-center rounded-md border">
                <Sun className="h-4 w-4" />
            </button>
        );
    }

    const isDark = theme === "dark";

    const handleThemeToggle = () => {
        const newTheme = isDark ? "light" : "dark";
        setTheme(newTheme);
        // Принудительно применяем новую тему
        setTimeout(() => {
            forceApplyTheme(newTheme);
        }, 50);
    };

    return (
        <button
            aria-label="Переключить тему"
            onClick={handleThemeToggle}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border hover:bg-gray-50 dark:hover:bg-gray-800"
        >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
    );
}


