"use client";

import { twMerge } from "tailwind-merge";
import type { SelectHTMLAttributes } from "react";

type Props = SelectHTMLAttributes<HTMLSelectElement>;

export function Select({ className, ...props }: Props) {
    const base = "flex h-10 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 dark:placeholder:text-gray-400 dark:focus:ring-indigo-400 dark:!bg-gray-800 dark:!text-gray-100";

    return <select className={twMerge(base, className)} {...props} />;
}

export function SelectContent({ children, className, ...props }: { children: React.ReactNode; className?: string }) {
    return <div className={twMerge("relative", className)} {...props}>{children}</div>;
}

export function SelectItem({ children, value, className, ...props }: { children: React.ReactNode; value: string; className?: string }) {
    return <option value={value} className={twMerge("", className)} {...props}>{children}</option>;
}

export function SelectTrigger({ children, className, ...props }: { children: React.ReactNode; className?: string }) {
    return <div className={twMerge("flex h-10 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 dark:focus:ring-indigo-400 dark:!bg-gray-800 dark:!text-gray-100", className)} {...props}>{children}</div>;
}

export function SelectValue({ placeholder, className, ...props }: { placeholder?: string; className?: string }) {
    return <span className={twMerge("text-gray-500 dark:text-gray-400", className)} {...props}>{placeholder}</span>;
}
