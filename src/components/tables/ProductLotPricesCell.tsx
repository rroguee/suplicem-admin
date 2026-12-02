"use client";

import React from "react";
import { Sparkles } from "lucide-react";
import { formatCurrency } from "../interactions/formatCurrency";
import { ProductLotEntry, selectFeaturedLots } from "./productLotUtils";

interface Props {
  lots: ProductLotEntry[];
  unit: string;
  isExpanded: boolean;
  onToggleExpand: () => void;
}

export const ProductLotPricesCell: React.FC<Props> = ({
  lots,
  unit,
  isExpanded,
  onToggleExpand,
}) => {
  if (lots.length === 0) {
    return (
      <span className="text-xs text-gray-400 dark:text-gray-500">
        Sin lotes configurados
      </span>
    );
  }

  const featured = selectFeaturedLots(lots, 3);
  const discountedCount = lots.filter((l) => l.hasDiscount).length;

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {featured.map((lot) => (
        <button
          key={lot.qty}
          type="button"
          onClick={onToggleExpand}
          aria-expanded={isExpanded}
          title={`Ver tarifario completo — ${lot.qty} ${unit}: ${formatCurrency(lot.price)}`}
          className={`group inline-flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-left transition-[background-color,border-color,transform] duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500/60 ${
            isExpanded
              ? "border-orange-500/40 bg-orange-50/70 dark:border-orange-400/35 dark:bg-orange-500/10"
              : "border-gray-200/90 bg-gray-50/80 hover:border-gray-300 hover:bg-gray-100/80 dark:border-white/[0.08] dark:bg-white/[0.03] dark:hover:border-white/[0.16] dark:hover:bg-white/[0.06]"
          }`}
        >
          <div className="leading-tight">
            <span className="block text-[11px] font-medium tabular-nums text-gray-500 dark:text-gray-400">
              {lot.qty.toLocaleString()} {unit}
            </span>
            <span className="block text-xs font-semibold tabular-nums text-gray-900 dark:text-white">
              {formatCurrency(lot.price)}
            </span>
          </div>

          {lot.hasDiscount && (
            <span className="inline-flex items-center gap-0.5 rounded-md bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-emerald-700 dark:text-emerald-300">
              <Sparkles className="h-2.5 w-2.5" />-{lot.savingsPercent}%
            </span>
          )}
        </button>
      ))}

      {discountedCount > 0 && featured.every((f) => !f.hasDiscount) && (
        <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
          <Sparkles className="h-2.5 w-2.5" />
          {discountedCount} con descuento
        </span>
      )}
    </div>
  );
};
