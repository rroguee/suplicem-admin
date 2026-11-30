import React from "react";
import { formatRD } from "@/utils/currencyUtils";
import { OrderItem } from "../types";

interface Props {
  items: OrderItem[];
}

export const OrderDetailProductsList: React.FC<Props> = ({ items }) => {
  return (
    <div className="mb-5">
      <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-2">
        Productos ({items.length})
      </h3>
      <ul className="space-y-2">
        {items.map((item, idx) => (
          <li
            key={idx}
            className="p-3 bg-gray-50 dark:bg-gray-700/40 rounded-lg border border-gray-200 dark:border-gray-700 flex justify-between items-center text-xs"
          >
            <div>
              <p className="font-bold text-gray-900 dark:text-white">{item.name}</p>
              <p className="text-gray-500">
                Cantidad: {item.quantity} {item.unit}
              </p>
            </div>
            <div className="font-bold tabular-nums text-gray-900 dark:text-white">
              {formatRD(item.subtotal)}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};
