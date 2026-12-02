"use client";

import React, { useState } from "react";
import { Check, Copy, Layers, Sparkles } from "lucide-react";
import { formatCurrency } from "../interactions/formatCurrency";
import { ProductLotEntry } from "./productLotUtils";

interface Props {
  productName: string;
  unit: string;
  unitPrice: number;
  lots: ProductLotEntry[];
}

export const ProductLotSchedulePanel: React.FC<Props> = ({
  productName,
  unit,
  unitPrice,
  lots,
}) => {
  const [copiedQty, setCopiedQty] = useState<number | null>(null);

  const handleCopyQuote = async (lot: ProductLotEntry) => {
    const tonsText = lot.tons !== null ? ` (${lot.tons} Ton)` : "";
    const discountText = lot.hasDiscount ? ` · Ahorro ${lot.savingsPercent}%` : "";
    const quote = `${productName} — ${lot.qty.toLocaleString()} ${unit}${tonsText}: ${formatCurrency(lot.price)}${discountText}`;

    try {
      await navigator.clipboard.writeText(quote);
      setCopiedQty(lot.qty);
      setTimeout(() => {
        setCopiedQty((prev) => (prev === lot.qty ? null : prev));
      }, 1600);
    } catch {
      // Fallback silencioso si el navegador bloquea el portapapeles
    }
  };

  if (lots.length === 0) {
    return (
      <div className="px-5 py-4 text-xs text-gray-500 dark:text-gray-400">
        Este producto no tiene precios por lote registrados.
      </div>
    );
  }

  return (
    <div className="border-t border-gray-100 bg-gray-50/70 px-5 py-4 dark:border-white/[0.06] dark:bg-gray-900/45">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-orange-500/12 text-orange-600 dark:text-orange-400">
            <Layers className="h-3.5 w-3.5" />
          </span>
          <div>
            <p className="text-xs font-semibold text-gray-800 dark:text-white/90">
              Tarifario por lotes · {productName}
            </p>
            <p className="text-[11px] text-gray-500 dark:text-gray-400">
              Precio base: <span className="font-medium tabular-nums">{formatCurrency(unitPrice)}</span>/{unit} · Haz clic en un lote para copiar la cotización
            </p>
          </div>
        </div>
        <span className="rounded-md border border-gray-200 bg-white px-2 py-0.5 text-[11px] font-medium tabular-nums text-gray-600 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-gray-300">
          {lots.length} lotes disponibles
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {lots.map((lot) => {
          const isCopied = copiedQty === lot.qty;
          return (
            <button
              key={lot.qty}
              type="button"
              onClick={() => handleCopyQuote(lot)}
              title={`Copiar cotización de ${lot.qty} ${unit}`}
              className={`group relative flex flex-col justify-between rounded-lg border p-3 text-left transition-[background-color,border-color,transform] duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500/60 ${
                isCopied
                  ? "border-emerald-500/60 bg-emerald-50/70 dark:border-emerald-400/50 dark:bg-emerald-500/15"
                  : lot.hasDiscount
                  ? "border-emerald-500/30 bg-white hover:border-emerald-500/55 dark:border-emerald-400/25 dark:bg-gray-800/80 dark:hover:border-emerald-400/50"
                  : "border-gray-200/90 bg-white hover:border-orange-400/50 dark:border-white/[0.08] dark:bg-gray-800/75 dark:hover:border-orange-400/40"
              }`}
            >
              <div className="flex items-start justify-between gap-1.5">
                <div className="flex items-baseline gap-1">
                  <span className="text-sm font-bold tabular-nums text-gray-900 dark:text-white">
                    {lot.qty.toLocaleString()}
                  </span>
                  <span className="text-[11px] font-medium text-gray-400 dark:text-gray-500">
                    {unit}
                  </span>
                </div>

                {isCopied ? (
                  <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-300">
                    <Check className="h-3 w-3" />
                    Copiado
                  </span>
                ) : lot.hasDiscount ? (
                  <span className="inline-flex items-center gap-0.5 rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-emerald-700 dark:text-emerald-300">
                    <Sparkles className="h-2.5 w-2.5" />-{lot.savingsPercent}%
                  </span>
                ) : (
                  <Copy className="h-3 w-3 text-gray-300 opacity-0 transition-opacity duration-150 group-hover:opacity-100 dark:text-gray-500" />
                )}
              </div>

              <div className="mt-2">
                <p className="text-sm font-semibold tabular-nums text-gray-900 dark:text-white">
                  {formatCurrency(lot.price)}
                </p>
                <div className="mt-0.5 flex items-center justify-between gap-1 text-[11px] tabular-nums text-gray-400 dark:text-gray-400">
                  <span>{lot.tons !== null ? `${lot.tons} Ton` : "—"}</span>
                  {lot.hasDiscount && (
                    <span className="text-emerald-600 dark:text-emerald-400">
                      {formatCurrency(lot.effectiveUnitPrice)}/u
                    </span>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
