import { tr } from "../../locales";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Cell,
} from "recharts";
import { cn, formatMoney } from "../../lib/utils";
import {
    CHART_BAR_CURSOR,
    CHART_TOOLTIP_BOX_CLASS,
    CHART_TOOLTIP_TEXT_CLASS,
    CHART_TOOLTIP_TITLE_CLASS,
} from "../ui/ChartTooltip";

interface TopProductsChartProps {
    data: Array<{ productName: string; quantity: number; revenue: number }>;
    className?: string;
}

export function TopProductsChart({ data, className }: TopProductsChartProps) {
    if (!data || data.length === 0) {
        return (
            <div
                className={cn(
                    "flex items-center justify-center h-32 text-sm text-slate-500",
                    className
                )}
            >
                {tr("No product sales today")}
            </div>
        );
    }

    const chartData = data.map((item) => ({
        name: item.productName,
        revenue: item.revenue,
        quantity: item.quantity,
    }));

    const colors = ["#a855f7", "#c084fc", "#d946ef", "#e879f9", "#f0abfc"];

    const renderCustomTooltip = ({
        active,
        payload,
    }: {
        active?: boolean;
        payload?: readonly {
            payload: { name: string; revenue: number; quantity: number };
        }[];
    }) => {
        if (active && payload && payload.length) {
            const item = payload[0].payload;
            return (
                <div className={CHART_TOOLTIP_BOX_CLASS}>
                    <p className={CHART_TOOLTIP_TITLE_CLASS}>{item.name}</p>
                    <p className={CHART_TOOLTIP_TEXT_CLASS}>
                        {tr("Revenue:")} {formatMoney(item.revenue)} {tr("Birr")}
                    </p>
                    <p className={CHART_TOOLTIP_TEXT_CLASS}>
                        {tr("Quantity:")} {item.quantity} {tr("sold")}
                    </p>
                </div>
            );
        }
        return null;
    };

    const minChartWidth = 400;
    const chartHeight = Math.max(200, data.length * 50);

    return (
        <div className={cn("w-full overflow-x-auto", className)}>
            <div style={{ minWidth: `${minChartWidth}px` }} className="w-full">
                <ResponsiveContainer width="100%" height={chartHeight} minHeight={200}>
                    <BarChart
                        data={chartData}
                        layout="vertical"
                        margin={{ top: 5, right: 30, left: 80, bottom: 5 }}
                    >
                        <CartesianGrid
                            strokeDasharray="3 3"
                            stroke="#e2e8f0"
                            className="dark:stroke-slate-700"
                        />
                        <XAxis
                            type="number"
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
                        <YAxis
                            type="category"
                            dataKey="name"
                            tick={{ fontSize: 12, fill: "currentColor" }}
                            className="text-slate-500 dark:text-slate-400"
                            width={70}
                        />
                        <Tooltip cursor={CHART_BAR_CURSOR} content={renderCustomTooltip} />
                        <Bar dataKey="revenue" radius={[0, 4, 4, 0]}>
                            {chartData.map((_, index) => (
                                <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}
