import type { ReactNode } from "react";
import { cn } from "../../lib/utils";

export const CHART_TOOLTIP_BOX_CLASS =
    "rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2 shadow-xl";
export const CHART_TOOLTIP_TITLE_CLASS = "text-sm font-semibold text-slate-950 dark:text-white";
export const CHART_TOOLTIP_TEXT_CLASS = "text-sm font-medium text-slate-700 dark:text-slate-200";
export const CHART_BAR_CURSOR = { fill: "rgba(148, 163, 184, 0.15)" };

interface TooltipPayloadEntry {
    name?: string;
    value?: number | string;
    color?: string;
    payload?: Record<string, unknown>;
}

interface ChartTooltipProps {
    active?: boolean;
    label?: string | number;
    payload?: readonly TooltipPayloadEntry[];
    valueFormatter?: (value: number | string, name?: string) => string;
    labelFormatter?: (label: string | number) => ReactNode;
    className?: string;
}

export function ChartTooltip({
    active,
    label,
    payload,
    valueFormatter,
    labelFormatter,
    className,
}: ChartTooltipProps) {
    if (!active || !payload || payload.length === 0) {
        return null;
    }

    const displayLabel = label !== undefined && labelFormatter ? labelFormatter(label) : label;

    return (
        <div className={cn(CHART_TOOLTIP_BOX_CLASS, className)}>
            {displayLabel !== undefined && displayLabel !== "" && (
                <p className={cn(CHART_TOOLTIP_TITLE_CLASS, "mb-1")}>{displayLabel}</p>
            )}
            <div className="space-y-0.5">
                {payload.map((entry, idx) => {
                    const color =
                        entry.color ||
                        (typeof entry.payload?.fill === "string" ? entry.payload.fill : undefined) ||
                        (typeof entry.payload?.color === "string" ? entry.payload.color : undefined);
                    const rawVal = entry.value ?? "";
                    const formattedVal = valueFormatter
                        ? valueFormatter(rawVal, entry.name)
                        : typeof rawVal === "number"
                          ? rawVal.toLocaleString("en-US", { maximumFractionDigits: 2 })
                          : String(rawVal);

                    return (
                        <div
                            key={`${entry.name ?? idx}-${idx}`}
                            className="flex items-center gap-2 text-sm"
                        >
                            {color && (
                                <span
                                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                                    style={{ backgroundColor: color }}
                                />
                            )}
                            {entry.name && (
                                <span className={CHART_TOOLTIP_TEXT_CLASS}>{entry.name}:</span>
                            )}
                            <span className="font-semibold text-slate-950 dark:text-white">
                                {formattedVal}
                            </span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
