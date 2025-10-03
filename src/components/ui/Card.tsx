import type { ReactNode } from "react";
import { twMerge } from "tailwind-merge";

export function Card({ className, children }: { className?: string; children: ReactNode }) {
    return (
        <div className={twMerge("rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900 dark:!bg-gray-900", className)}>
            {children}
        </div>
    );
}

export function CardTitle({ className, children }: { className?: string; children: ReactNode }) {
    return <h3 className={twMerge("mb-2 text-lg font-semibold text-gray-900 dark:text-gray-100", className)}>{children}</h3>;
}

export function CardDescription({ className, children }: { className?: string; children: ReactNode }) {
    return <p className={twMerge("text-sm text-gray-600 dark:text-gray-400", className)}>{children}</p>;
}


