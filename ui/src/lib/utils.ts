import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export function formatMoney(
    value: number | string | null | undefined,
    options?: { minimumFractionDigits?: number; maximumFractionDigits?: number }
): string {
    const num = typeof value === "number" ? value : Number(value ?? 0);
    const safe = Number.isFinite(num) ? num : 0;
    return new Intl.NumberFormat("en-US", {
        minimumFractionDigits: options?.minimumFractionDigits ?? 2,
        maximumFractionDigits: options?.maximumFractionDigits ?? 2,
    }).format(safe);
}
