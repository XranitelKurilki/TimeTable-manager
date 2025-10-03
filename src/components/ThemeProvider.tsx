"use client";

import { ThemeProvider as NextThemesProvider, useTheme } from "next-themes";
import type { ReactNode } from "react";
import { useEffect } from "react";
import { forceApplyTheme, checkAndFixStyles } from "@/lib/force-refresh";

export function ThemeProvider({ children }: { children: ReactNode }) {
    return (
        <NextThemesProvider
            attribute="class"
            defaultTheme="light"
            enableSystem={false}
            storageKey="stm-theme"
            disableTransitionOnChange={false}
        >
            <ThemeInitializer />
            {children}
        </NextThemesProvider>
    );
}

function ThemeInitializer() {
    const { theme, setTheme } = useTheme();

    useEffect(() => {
        // Принудительно применяем тему при загрузке
        const storedTheme = localStorage.getItem('stm-theme');
        if (storedTheme && storedTheme !== 'system') {
            setTheme(storedTheme);
        } else {
            setTheme('light');
        }

        // Принудительно применяем тему
        const currentTheme = theme || 'light';
        forceApplyTheme(currentTheme);

        // Проверяем и исправляем стили
        setTimeout(() => {
            checkAndFixStyles();
        }, 100);

        // Повторяем проверку через некоторое время
        setTimeout(() => {
            checkAndFixStyles();
        }, 1000);
    }, [theme, setTheme]);

    return null;
}

// Debug and force light theme
export function ThemeDebugger() {
    const { theme, setTheme, resolvedTheme } = useTheme();
    useEffect(() => {
        // Force light theme on mount if nothing is stored
        if (!theme || theme === "system") {
            setTheme("light");
        }
        // Log current theme
        console.log("[ThemeDebugger] theme:", theme, "resolved:", resolvedTheme, "html.class:", document.documentElement.className);
    }, [theme, setTheme, resolvedTheme]);
    return null;
}


