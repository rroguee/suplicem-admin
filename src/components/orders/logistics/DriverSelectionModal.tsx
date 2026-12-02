'use client';

import React, { useMemo, useState } from 'react';
import { Search, Globe } from 'lucide-react';
import { Modal } from '@/components/ui/modal';
import Button from '@/components/ui/button/Button';
import { User } from '@/services/usersService';
import type { ActiveDriverTrip } from '@/hooks/useActiveDriverTrips';
import { DriverOptionCard } from './DriverOptionCard';

interface DriverSelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  drivers: User[];
  selectedDriverId: string;
  onSelectDriver: (driverId: string) => void;
  targetTons?: number;
  activeTripsByDriver?: Record<string, ActiveDriverTrip>;
  allowUnassigned?: boolean;
}

export const DriverSelectionModal: React.FC<DriverSelectionModalProps> = ({
  isOpen,
  onClose,
  drivers,
  selectedDriverId,
  onSelectDriver,
  targetTons,
  activeTripsByDriver = {},
  allowUnassigned = true,
}) => {
  const [query, setQuery] = useState('');

  const filteredDrivers = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return drivers;
    return drivers.filter((d) => {
      const fullName = `${d.names || ''} ${d.lastNames || ''}`.toLowerCase();
      const code = (d.driverCode || '').toLowerCase();
      const plate = (d.vehicle?.plateNumber || '').toLowerCase();
      const vehicle = `${d.vehicle?.brand || ''} ${d.vehicle?.model || ''}`.toLowerCase();
      return (
        fullName.includes(q) ||
        code.includes(q) ||
        plate.includes(q) ||
        vehicle.includes(q)
      );
    });
  }, [drivers, query]);

  if (!isOpen) return null;

  const estFundas =
    typeof targetTons === 'number' && targetTons > 0
      ? Math.round((targetTons * 1000) / 42.5)
      : null;

  const handleClose = () => {
    setQuery('');
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} className="max-w-xl">
      <div className="bg-white dark:bg-gray-900 p-6 rounded-3xl">
        <div className="border-b border-gray-200 dark:border-gray-800 pb-4 pr-10">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">
            Asignar Conductor
          </h3>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            Verifica la capacidad del vehículo, placa y disponibilidad en ruta.
          </p>
          {targetTons !== undefined && (
            <div className="mt-3 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gray-100 dark:bg-gray-800 text-xs tabular-nums">
              <span className="text-gray-500 dark:text-gray-400">Carga del camión:</span>
              <strong className="font-bold text-gray-900 dark:text-white">
                {targetTons.toFixed(2)} t
              </strong>
              {estFundas !== null && (
                <span className="text-gray-500 dark:text-gray-400">
                  (~{estFundas} fundas)
                </span>
              )}
            </div>
          )}
        </div>

        {/* Buscador rápido */}
        <div className="relative mt-4 mb-3">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por nombre, código, placa o vehículo..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/80 text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40"
          />
        </div>

        <div className="space-y-2.5 max-h-[55vh] overflow-y-auto pr-1">
          {allowUnassigned && (
            <button
              type="button"
              onClick={() => {
                onSelectDriver('');
                handleClose();
              }}
              className={`w-full text-left p-3.5 rounded-xl border transition-colors flex items-center justify-between gap-3 ${
                !selectedDriverId
                  ? 'border-blue-500 bg-blue-50/70 dark:bg-blue-950/30 dark:border-blue-400'
                  : 'border-gray-200 dark:border-gray-700/80 hover:bg-gray-50 dark:hover:bg-gray-800'
              }`}
            >
              <div className="flex items-start gap-2.5">
                <Globe className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />
                <div>
                  <p className="font-semibold text-sm text-gray-900 dark:text-white">
                    Bolsa General (Sin Asignar)
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Disponible para cualquier conductor con capacidad.
                  </p>
                </div>
              </div>
              <span
                className={`h-4 w-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                  !selectedDriverId
                    ? 'border-blue-600 dark:border-blue-400'
                    : 'border-gray-300 dark:border-gray-600'
                }`}
                aria-hidden="true"
              >
                {!selectedDriverId && (
                  <span className="h-2 w-2 rounded-full bg-blue-600 dark:bg-blue-400" />
                )}
              </span>
            </button>
          )}

          {filteredDrivers.length === 0 ? (
            <div className="py-8 text-center text-sm text-gray-500 dark:text-gray-400">
              No se encontraron conductores con ese criterio.
            </div>
          ) : (
            filteredDrivers.map((driver) => (
              <DriverOptionCard
                key={driver.uid}
                driver={driver}
                targetTons={targetTons}
                isSelected={selectedDriverId === driver.uid}
                activeTrip={activeTripsByDriver[driver.uid]}
                onSelect={() => {
                  onSelectDriver(driver.uid);
                  handleClose();
                }}
              />
            ))
          )}
        </div>

        <div className="mt-5 pt-3 border-t border-gray-200 dark:border-gray-800 flex justify-end">
          <Button variant="outline" size="sm" onClick={handleClose}>
            Cancelar
          </Button>
        </div>
      </div>
    </Modal>
  );
};
