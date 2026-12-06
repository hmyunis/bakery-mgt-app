import { tr } from "../../locales";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { cn, formatMoney } from "../../lib/utils";
import {
    CHART_BAR_CURSOR,
    CHART_TOOLTIP_BOX_CLASS,
    CHART_TOOLTIP_TEXT_CLASS,
    CHART_TOOLTIP_TITLE_CLASS,
} from "../ui/ChartTooltip";

function formatHour(hour: number): string {
    return `${hour}:00`;
}

interface SalesByHourChartProps {
    data: Array<{ hour: number; count: number; total: number }>;
    className?: string;
}

export function SalesByHourChart({ data, className }: SalesByHourChartProps) {
    if (!data || data.length === 0) {
        return (
            <div
                className={cn(
                    "flex items-center justify-center h-48 text-sm text-slate-500",
                    className
                )}
            >
                {tr("No sales data available")}
            </div>
        );
    }

    const chartData = data.map((item) => ({
        hour: formatHour(item.hour),
        revenue: item.total,
        count: item.count,
    }));

    const renderCustomTooltip = ({
        active,
        payload,
    }: {
        active?: boolean;
        payload?: readonly {
            payload: { hour: string; revenue: number; count: number };
        }[];
    }) => {
        if (active && payload && payload.length) {
            const item = payload[0].payload;
            return (
                <div className={CHART_TOOLTIP_BOX_CLASS}>
                    <p className={CHART_TOOLTIP_TITLE_CLASS}>{item.hour}</p>
                    <p className={CHART_TOOLTIP_TEXT_CLASS}>
                        {tr("Revenue:")} {formatMoney(item.revenue)} {tr("Birr")}
                    </p>
                    <p className={CHART_TOOLTIP_TEXT_CLASS}>
                        {tr("Sales:")} {item.count}
                    </p>
                </div>
            );
        }
        return null;
    };

    const minChartWidth = Math.max(400, chartData.length * 50);

    return (
        <div className={cn("w-full overflow-x-auto", className)}>
            <div style={{ minWidth: `${minChartWidth}px` }} className="w-full">
                <ResponsiveContainer width="100%" height={200} minHeight={200}>
                    <BarChart data={chartData} margin={{ top: 5, right: 5, left: 0, bottom: 5 }}>
                        <CartesianGrid
                            strokeDasharray="3 3"
                            stroke="#e2e8f0"
                            className="dark:stroke-slate-700"
                        />
                        <XAxis
                            dataKey="hour"
                            tick={{ fontSize: 12, fill: "currentColor" }}
                            className="text-slate-500 dark:text-slate-400"
                            angle={-45}
                            textAnchor="end"
                            height={60}
                        />
                        <YAxis
                            tick={{ fontSize: 12, fill: "currentColor" }}
                            className="text-slate-500 dark:text-slate-400"
                            tickFormatter={(value) =>
                                formatMoney(value, {
                                    minimumFractionDigits: 0,
                                    maximumFractionDigits: 0,
                                })
                            }
                            width={60}
                        />
                        <Tooltip cursor={CHART_BAR_CURSOR} content={renderCustomTooltip} />
                        <Bar
                            dataKey="revenue"
                            fill="#6366f1"
                            radius={[4, 4, 0, 0]}
                            className="hover:opacity-80 transition-opacity"
                        />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}
