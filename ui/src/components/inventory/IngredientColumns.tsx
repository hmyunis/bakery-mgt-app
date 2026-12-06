import { tr } from "../../locales";
import { type ColumnDef } from "@tanstack/react-table";
import type { Ingredient } from "../../types/inventory";
import { formatMoney } from "../../lib/utils";
import { Button, Chip, Tooltip } from "@heroui/react";
import { Edit, Trash2, AlertTriangle, ShoppingCart, RotateCcw, ArrowRight } from "lucide-react";

export const getIngredientColumns = ({
    onEdit,
    onDelete,
    onAddPurchase,
    onAdjustStock,
    onTransfer,
}: {
    onEdit?: (ingredient: Ingredient) => void;
    onDelete?: (ingredient: Ingredient) => void;
    onAddPurchase?: (ingredient: Ingredient) => void;
    onAdjustStock?: (ingredient: Ingredient) => void;
    onTransfer?: (ingredient: Ingredient) => void;
}): ColumnDef<Ingredient>[] => [
    {
        id: "rowNumber",
        header: "#",
        cell: ({ row }) => <span className="text-sm text-muted-foreground">{row.index + 1}</span>,
        size: 50,
    },
    {
        accessorKey: "name",
        header: tr("Name"),
        cell: ({ row }) => (
            <span className="font-medium text-zinc-900 dark:text-zinc-100">
                {row.original.name}
            </span>
        ),
    },
    {
        accessorKey: "unit",
        header: tr("Unit"),
        cell: ({ row }) => (
            <Chip variant="flat" size="sm" className="uppercase">
                {row.original.unit}
            </Chip>
        ),
    },
    {
        accessorKey: "current_stock",
        header: tr("Current Stock"),
        cell: ({ row }) => {
            const ingredient = row.original;
            const isLowStock = ingredient.current_stock <= ingredient.reorder_point;

            return (
                <div className="flex items-center gap-2">
                    {isLowStock && (
                        <AlertTriangle className="h-4 w-4 text-warning-500 flex-shrink-0" />
                    )}
                    <span
                        className={
                            isLowStock
                                ? "text-warning-600 dark:text-warning-400 font-medium"
                                : "text-zinc-900 dark:text-zinc-100"
                        }
                    >
                        {ingredient.current_stock.toFixed(3)} {ingredient.unit}
                    </span>
                </div>
            );
        },
    },
    {
        accessorKey: "reorder_point",
        header: tr("Reorder Point"),
        cell: ({ row }) => {
            const ingredient = row.original;
            const isLowStock = ingredient.current_stock <= ingredient.reorder_point;

            return (
                <div className="flex items-center gap-2">
                    <span
                        className={
                            isLowStock
                                ? "text-warning-600 dark:text-warning-400 font-medium"
                                : "text-zinc-900 dark:text-zinc-100"
                        }
                    >
                        {ingredient.reorder_point.toFixed(3)} {ingredient.unit}
                    </span>
                    {isLowStock && (
                        <Chip color="warning" variant="flat" size="sm">
                            {tr("Low Stock")}
                        </Chip>
                    )}
                </div>
            );
        },
    },
    {
        accessorKey: "average_cost_per_unit",
        header: tr("Avg Cost/Unit"),
        cell: ({ row }) => (
            <span className="text-zinc-900 dark:text-zinc-100">
                {formatMoney(row.original.average_cost_per_unit)} {tr("Birr")}
            </span>
        ),
    },
    {
        id: "actions",
        header: tr("Actions"),
        cell: ({ row }) => {
            const ingredient = row.original;
            return (
                <div className="flex items-center gap-2">
                    {onTransfer && (
                        <Tooltip content={tr("Transfer to Kitchen")} placement="top">
                            <Button
                                isIconOnly
                                size="sm"
                                variant="flat"
                                color="secondary"
                                className="min-w-8 w-8 h-8 p-2"
                                onPress={() => onTransfer(ingredient)}
                            >
                                <ArrowRight className="h-4 w-4" />
                            </Button>
                        </Tooltip>
                    )}
                    {onAddPurchase && (
                        <Tooltip content={tr("Record Purchase")} placement="top">
                            <Button
                                isIconOnly
                                size="sm"
                                variant="flat"
                                color="success"
                                className="min-w-8 w-8 h-8 p-2"
                                onPress={() => onAddPurchase(ingredient)}
                            >
                                <ShoppingCart className="h-4 w-4" />
                            </Button>
                        </Tooltip>
                    )}
                    {onAdjustStock && (
                        <Tooltip content={tr("Adjust Stock")} placement="top">
                            <Button
                                isIconOnly
                                size="sm"
                                variant="flat"
                                color="warning"
                                className="min-w-8 w-8 h-8 p-2"
                                onPress={() => onAdjustStock(ingredient)}
                            >
                                <RotateCcw className="h-4 w-4" />
                            </Button>
                        </Tooltip>
                    )}
                    {onEdit && (
                        <Tooltip content={tr("Edit Ingredient")} placement="top">
                            <Button
                                isIconOnly
                                size="sm"
                                variant="flat"
                                color="primary"
                                className="min-w-8 w-8 h-8 p-2"
                                onPress={() => onEdit(ingredient)}
                            >
                                <Edit className="h-4 w-4" />
                            </Button>
                        </Tooltip>
                    )}
                    {onDelete && (
                        <Tooltip content={tr("Delete Ingredient")} placement="top">
                            <Button
                                isIconOnly
                                size="sm"
                                variant="flat"
                                color="danger"
                                className="min-w-8 w-8 h-8 p-2"
                                onPress={() => onDelete(ingredient)}
                            >
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </Tooltip>
                    )}
                </div>
            );
        },
    },
];
