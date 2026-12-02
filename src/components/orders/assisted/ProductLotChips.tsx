"use client";

import React, { useState, useMemo } from "react";
import { ChevronDown, ChevronUp, Sparkles } from "lucide-react";
import { formatCurrency } from "@/components/interactions/formatCurrency";
import type { Product } from "./AssistedOrderProductRow";

interface Props {
  product: Product;
  currentQty: number;
  onSelectQty: (qty: number) => void;
}

interface LotOption {
  qty: number;
  price: number;
  hasDiscount: boolean;
  savingsPercent: number;
}

const KEY_MILESTONES = [100, 250, 500, 1000];

export const ProductLotChips: React.FC<Props> = ({
  product,
  currentQty,
  onSelectQty,
}) => {
  const [expanded, setExpanded] = useState(false);

  const lotEntries = useMemo<LotOption[]>(() => {
    const combinedLots: Record<string, number> = {
      ...(product.lotPrices || {}),
      ...(product.manualLotPrices || {}),
    };

    if (product.lotSize && product.lotPrice && !combinedLots[String(product.lotSize)]) {
      combinedLots[String(product.lotSize)] = product.lotPrice;
    }

    const baseUnitPrice = Number(product.price) || 0;

    return Object.entries(combinedLots)
      .map(([qtyKey, lotPrice]) => {
        const qty = Number(qtyKey);
        const price = Number(lotPrice);
        const baseTotal = baseUnitPrice * qty;
        const hasDiscount = baseTotal > 0 && price < baseTotal - 0.5;
        const savingsPercent = hasDiscount
          ? Math.round(((baseTotal - price) / baseTotal) * 100)
          : 0;
        return { qty, price, hasDiscount, savingsPercent };
      })
      .filter((entry) => entry.qty > 0 && entry.price > 0)
      .sort((a, b) => a.qty - b.qty);
  }, [product]);

  const featuredLots = useMemo(() => {
    if (lotEntries.length <= 4) return lotEntries;

    // Priorizar lotes con descuento real y luego hitos operativos clave (100, 250, 500, 1000)
    const discounted = lotEntries.filter((l) => l.hasDiscount);
    const milestones = lotEntries.filter((l) => KEY_MILESTONES.includes(l.qty));
    const merged: LotOption[] = [];

    for (const candidate of [...discounted, ...milestones, ...lotEntries]) {
      if (merged.length >= 4) break;
      if (!merged.some((m) => m.qty === candidate.qty)) {
        merged.push(candidate);
      }
    }

    return merged.sort((a, b) => a.qty - b.qty);
  }, [lotEntries]);

  if (lotEntries.length === 0) return null;

  const visibleLots = expanded ? lotEntries : featuredLots;
  const hasMore = lotEntries.length > featuredLots.length;
  const selectedIsHidden =
    !expanded &&
    currentQty > 0 &&
    lotEntries.some((l) => l.qty === currentQty) &&
    !featuredLots.some((l) => l.qty === currentQty);

  return (
    <div className="space-y-2">
      {/* Cabecera compacta */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
          {expanded ? `Todos los lotes (${lotEntries.length})` : "Lotes rápidos"}
        </span>

        {hasMore && (
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-expanded={expanded}
            className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-white/[0.06] dark:hover:text-gray-100"
          >
            <span>
              {expanded
                ? "Ver menos"
                : selectedIsHidden
                ? `Ver todos (${currentQty} sel.)`
                : `Ver todos (${lotEntries.length})`}
            </span>
            {expanded ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>
        )}
      </div>

      {/* Grilla compacta con jerarquía en 2 niveles y tabular-nums */}
      <div
        className={`grid grid-cols-2 gap-1.5 ${
          expanded ? "max-h-44 overflow-y-auto pr-1" : ""
        }`}
      >
        {visibleLots.map((lot) => {
          const isSelected = currentQty === lot.qty;
          return (
            <button
              key={lot.qty}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelectQty(lot.qty)}
              className={`group flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition-[background-color,border-color,transform] duration-150 active:scale-[0.98] ${
                isSelected
                  ? "border-orange-500/80 bg-orange-500/15 ring-1 ring-orange-500/30 dark:border-orange-400/80 dark:bg-orange-500/20"
                  : "border-gray-200/80 bg-gray-50/70 hover:border-gray-300 hover:bg-gray-100/80 dark:border-white/[0.08] dark:bg-gray-900/45 dark:hover:border-white/[0.16] dark:hover:bg-white/[0.06]"
              }`}
              title={`Seleccionar ${lot.qty} ${product.unit || "fundas"} por ${formatCurrency(lot.price)}`}
            >
              <div className="min-w-0">
                <div className="flex items-baseline gap-1">
                  <span
                    className={`text-sm font-bold tabular-nums leading-none ${
                      isSelected
                        ? "text-orange-700 dark:text-orange-200"
                        : "text-gray-900 dark:text-white"
                    }`}
                  >
                    {lot.qty.toLocaleString()}
                  </span>
                  <span className="text-[10px] font-medium text-gray-400 dark:text-gray-500">
                    {product.unit || "fnd"}
                  </span>
                </div>
                <p
                  className={`mt-1 text-xs font-medium tabular-nums leading-none ${
                    isSelected
                      ? "text-orange-600 dark:text-orange-300"
                      : "text-gray-600 dark:text-gray-300"
                  }`}
                >
                  {formatCurrency(lot.price)}
                </p>
              </div>

              {lot.hasDiscount && (
                <span className="inline-flex shrink-0 items-center gap-0.5 rounded-md bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-emerald-700 dark:text-emerald-300">
                  <Sparkles className="h-2.5 w-2.5" />
                  -{lot.savingsPercent}%
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
