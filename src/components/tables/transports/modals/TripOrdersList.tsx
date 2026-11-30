'use client';

import React, { useState } from 'react';
import { MapPin, ChevronDown, ChevronUp } from 'lucide-react';
import { TripOrder } from '../types';

interface TripOrdersListProps {
  orders?: TripOrder[];
}

export const TripOrdersList: React.FC<TripOrdersListProps> = ({ orders = [] }) => {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  if (!orders || orders.length === 0) {
    return (
      <div>
        <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2">
          Órdenes Despachadas (0)
        </h4>
        <p className="text-xs text-gray-400 italic">No hay órdenes asignadas a este viaje.</p>
      </div>
    );
  }

  return (
    <div>
      <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2">
        Órdenes Despachadas ({orders.length})
      </h4>
      <div className="space-y-2">
        {orders.map((order, idx) => {
          const isExp = expandedIndex === idx;
          return (
            <div key={order.id} className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 overflow-hidden">
              <div
                onClick={() => setExpandedIndex(isExp ? null : idx)}
                className="p-3 flex justify-between items-center cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-750"
              >
                <div>
                  <span className="text-xs font-bold text-gray-900 dark:text-white">ORD-{order.orderNumber}</span>
                  <span className="text-xs text-gray-500 ml-2">({order.userNames} {order.userLastNames})</span>
                </div>
                {isExp ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
              </div>

              {isExp && (
                <div className="p-3 bg-gray-50/70 dark:bg-gray-800/80 border-t border-gray-100 dark:border-gray-700 text-xs space-y-2">
                  <div>
                    <p className="font-semibold text-gray-700 dark:text-gray-300">Materiales:</p>
                    {order.items?.map((it: { name: string; quantity: number; unit: string }, i: number) => (
                      <p key={i} className="text-gray-500 pl-2">• {it.name}: {it.quantity} {it.unit}</p>
                    ))}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-700 dark:text-gray-300">Entregas:</p>
                    {order.deliveries?.map((d: { address?: { description: string }; status: string }, di: number) => (
                      <div key={di} className="flex items-start gap-1.5 text-gray-500 pl-2 mt-0.5">
                        <MapPin className="w-3.5 h-3.5 text-sky-500 shrink-0 mt-0.5" />
                        <span>{d.address?.description} ({d.status === 'delivered' ? '✅ Entregado' : 'Pendiente'})</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
