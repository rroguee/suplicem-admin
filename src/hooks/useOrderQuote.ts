"use client";

import { useState, useEffect } from "react";
import { quoteOrder, OrderQuoteResponse } from "@/services/ordersService";

export function useOrderQuote(items: { productId: string; quantity: number }[]) {
  const [quote, setQuote] = useState<OrderQuoteResponse | null>(null);
  const [quoting, setQuoting] = useState(false);

  const itemsKey = JSON.stringify(
    items.map((it) => ({ productId: it.productId, quantity: it.quantity }))
  );

  useEffect(() => {
    const parsed: { productId: string; quantity: number }[] = JSON.parse(itemsKey);
    const validItems = parsed.filter((it) => it.quantity >= 50 && it.quantity % 50 === 0);

    if (validItems.length === 0) {
      setQuote(null);
      setQuoting(false);
      return;
    }

    let cancelled = false;
    setQuoting(true);

    const timer = setTimeout(async () => {
      try {
        const res = await quoteOrder(validItems);
        if (!cancelled && res.success && res.quote) {
          setQuote(res.quote);
        }
      } catch {
        if (!cancelled) setQuote(null);
      } finally {
        if (!cancelled) setQuoting(false);
      }
    }, 250);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [itemsKey]);

  return { quote, quoting };
}