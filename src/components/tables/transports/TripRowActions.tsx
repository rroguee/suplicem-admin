'use client';

import React from 'react';
import { Eye } from 'lucide-react';
import { Trip } from './types';

interface TripRowActionsProps {
  trip: Trip;
  onViewDetail: (tripId: string) => void;
}

export const TripRowActions: React.FC<TripRowActionsProps> = ({
  trip,
  onViewDetail,
}) => {
  return (
    <div className="flex items-center gap-1.5 justify-end">
      {/* Botón Ver Detalle */}
      <button
        type="button"
        onClick={() => onViewDetail(trip.id)}
        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700 rounded-lg transition-all"
        title="Ver Detalle Completo del Viaje"
      >
        <Eye className="w-3.5 h-3.5 text-gray-500" />
        <span>Detalle</span>
      </button>
    </div>
  );
};
