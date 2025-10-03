"use client";

import { twMerge } from "tailwind-merge";
import type { InputHTMLAttributes } from "react";

type Props = InputHTMLAttributes<HTMLInputElement>;

export function Checkbox({ className, ...props }: Props) {
    const base = "h-4 w-4 rounded border border-gray-300 bg-white text-indigo-600 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-600 dark:bg-gray-800 dark:text-indigo-400 dark:focus:ring-indigo-400 dark:focus:ring-offset-gray-800 dark:!bg-gray-800 dark:!text-indigo-400";

    return <input type="checkbox" className={twMerge(base, className)} {...props} />;
}
