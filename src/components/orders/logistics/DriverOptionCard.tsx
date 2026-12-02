'use client';

import React from 'react';
import { Truck, Phone, CheckCircle2, Navigation, AlertTriangle } from 'lucide-react';
import type { User } from '@/services/usersService';
import type { ActiveDriverTrip } from '@/hooks/useActiveDriverTrips';

interface DriverOptionCardProps {
  driver: User;
  targetTons?: number;
  isSelected: boolean;
  activeTrip?: ActiveDriverTrip;
  onSelect: () => void;
}

export const DriverOptionCard: React.FC<DriverOptionCardProps> = ({
  driver,
  targetTons,
  isSelected,
  activeTrip,
  onSelect,
}) => {
  const driverCode =
    driver.driverCode || `COND-${driver.uid?.slice(0, 5).toUpperCase() || 'XXXX'}`;
  const capacity = Number(driver.vehicle?.tons) || 0;
  const vehicleLabel = [driver.vehicle?.brand, driver.vehicle?.model]
    .filter(Boolean)
    .join(' ');
  const plate = driver.vehicle?.plateNumber;
  const hasLoadTarget = typeof targetTons === 'number' && targetTons > 0;
  const exceedsCapacity = hasLoadTarget && capacity > 0 && targetTons > capacity;
  const requiredTrips =
    hasLoadTarget && capacity > 0 ? Math.ceil(targetTons / capacity) : 1;

  return (
    <button
      type="button"
      onClick={onSelect}
      className={`w-full text-left p-3.5 rounded-xl border transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500/40 ${
        isSelected
          ? 'border-blue-500 bg-blue-50/70 dark:bg-blue-950/30 dark:border-blue-400'
          : 'border-gray-200 dark:border-gray-700/80 bg-white dark:bg-gray-800/60 hover:border-gray-300 dark:hover:border-gray-600 hover:bg-gray-50/80 dark:hover:bg-gray-800'
      }`}
    >
      {/* Fila 1: Código + Nombre + Indicador de selección */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200">
              {driverCode}
            </span>
            <span className="font-semibold text-sm text-gray-900 dark:text-white truncate">
              {driver.names} {driver.lastNames}
            </span>
          </div>
          {driver.phone && (
            <p className="mt-1 flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400 tabular-nums">
              <Phone className="w-3.5 h-3.5 shrink-0" />
              {driver.phone}
            </p>
          )}
        </div>

        <span
          className={`mt-0.5 h-4 w-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
            isSelected
              ? 'border-blue-600 dark:border-blue-400'
              : 'border-gray-300 dark:border-gray-600'
          }`}
          aria-hidden="true"
        >
          {isSelected && (
            <span className="h-2 w-2 rounded-full bg-blue-600 dark:bg-blue-400" />
          )}
        </span>
      </div>

      {/* Fila 2: Vehículo, Placa y Capacidad */}
      <div className="mt-2.5 pt-2.5 border-t border-gray-100 dark:border-gray-700/60 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-1.5 text-gray-600 dark:text-gray-300">
          <Truck className="w-3.5 h-3.5 text-gray-400 shrink-0" />
          <span>{vehicleLabel || 'Vehículo sin especificar'}</span>
          {plate && (
            <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-gray-100 dark:bg-gray-700/80 text-gray-700 dark:text-gray-200">
              {plate}
            </span>
          )}
        </div>

        <span className="tabular-nums text-gray-600 dark:text-gray-300">
          Capacidad:{' '}
          <strong className="font-semibold text-gray-900 dark:text-white">
            {capacity > 0 ? `${capacity.toFixed(2)} t` : 'No registrada'}
          </strong>
        </span>
      </div>

      {/* Fila 3: Estado operativo y relación carga/capacidad */}
      <div className="mt-2 flex flex-wrap items-center gap-2">
        {activeTrip ? (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-amber-100/80 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
            <Navigation className="w-3 h-3" />
            En ruta: Viaje #{activeTrip.tripNumber || activeTrip.id.slice(0, 6)} (
            {(activeTrip.totalTons || 0).toFixed(2)} t)
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-emerald-100/80 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
            <CheckCircle2 className="w-3 h-3" />
            Disponible
          </span>
        )}

        {hasLoadTarget && capacity > 0 && (
          <span
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium tabular-nums ${
              exceedsCapacity
                ? 'bg-red-100/80 text-red-700 dark:bg-red-950/60 dark:text-red-300'
                : 'bg-sky-100/80 text-sky-800 dark:bg-sky-950/60 dark:text-sky-300'
            }`}
          >
            {exceedsCapacity && <AlertTriangle className="w-3 h-3" />}
            {exceedsCapacity
              ? `Excede capacidad (+${(targetTons - capacity).toFixed(2)} t · ~${requiredTrips} viajes)`
              : 'Cubre esta carga en 1 viaje'}
          </span>
        )}
      </div>
    </button>
  );
};
