import React, { useState, useEffect } from "react";
import { ChevronRight, Truck, UserPlus, AlertTriangle, CheckCircle2, Navigation } from "lucide-react";
import type { User } from "@/services/usersService";
import type { ActiveDriverTrip } from "@/hooks/useActiveDriverTrips";

export interface TruckTripItem {
  id: string;
  totalTons: number;
  driverId?: string;
  driverName?: string;
  comments?: string;
  deliveryId?: string;
}

interface Props {
  truck: TruckTripItem;
  index: number;
  drivers: User[];
  activeTripsByDriver?: Record<string, ActiveDriverTrip>;
  onUpdateTons: (tons: number) => void;
  onOpenDriverModal: () => void;
  onRemove: () => void;
  canRemove: boolean;
}

export const TripTruckRow: React.FC<Props> = ({
  truck,
  index,
  drivers,
  activeTripsByDriver = {},
  onUpdateTons,
  onOpenDriverModal,
  onRemove,
  canRemove,
}) => {
  const estFundas = Math.round((truck.totalTons * 1000) / 42.5);
  const [localVal, setLocalVal] = useState<string>(String(truck.totalTons));

  const selectedDriver = truck.driverId
    ? drivers.find((d) => d.uid === truck.driverId)
    : undefined;
  const activeTrip = selectedDriver ? activeTripsByDriver[selectedDriver.uid] : undefined;
  const driverCapacity = Number(selectedDriver?.vehicle?.tons) || 0;
  const exceedsCapacity = driverCapacity > 0 && truck.totalTons > driverCapacity;
  const driverCode = selectedDriver
    ? selectedDriver.driverCode ||
      `COND-${selectedDriver.uid?.slice(0, 5).toUpperCase() || "XXXX"}`
    : "";
  const vehicleSummary = [
    selectedDriver?.vehicle?.brand,
    selectedDriver?.vehicle?.model,
  ]
    .filter(Boolean)
    .join(" ");

  useEffect(() => {
    setLocalVal(String(truck.totalTons));
  }, [truck.totalTons]);

  const handleInputChange = (val: string) => {
    setLocalVal(val);
    if (val === "" || val === ".") return;
    const num = parseFloat(val);
    if (!isNaN(num) && num > 0) {
      onUpdateTons(num);
    }
  };

  const handleInputBlur = () => {
    if (localVal === "" || isNaN(parseFloat(localVal)) || parseFloat(localVal) <= 0) {
      const fallback = truck.totalTons > 0 ? truck.totalTons : 1;
      setLocalVal(String(fallback));
      onUpdateTons(fallback);
    }
  };

  return (
    <div className="bg-gray-50 dark:bg-gray-800/60 rounded-xl p-4 border border-gray-200 dark:border-gray-700/80 mb-3">
      <div className="flex justify-between items-center mb-3">
        <div className="flex items-center gap-2">
          <Truck className="w-4 h-4 text-orange-500" />
          <span className="font-bold text-sm text-gray-900 dark:text-white">
            Camión #{index + 1}
          </span>
        </div>

        {canRemove && (
          <button
            type="button"
            onClick={onRemove}
            className="text-red-500 hover:text-red-700 text-xs font-semibold px-2 py-1 rounded hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
            title="Eliminar este camión"
          >
            ✕ Eliminar
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
        {/* Toneladas y fundas estimadas */}
        <div className="md:col-span-5">
          <label className="block text-[11px] font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-1.5">
            Carga (Toneladas)
          </label>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onUpdateTons(Math.max(1, Number((truck.totalTons - 1).toFixed(2))))}
              className="px-2.5 py-2 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 rounded-lg text-sm font-bold text-gray-800 dark:text-gray-200 transition-colors"
            >
              -1
            </button>
            <input
              type="text"
              inputMode="decimal"
              value={localVal}
              onChange={(e) => handleInputChange(e.target.value)}
              onBlur={handleInputBlur}
              className="w-24 px-2 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-center font-bold tabular-nums text-gray-900 dark:text-white bg-white dark:bg-gray-900/60"
            />
            <button
              type="button"
              onClick={() => onUpdateTons(Number((truck.totalTons + 1).toFixed(2)))}
              className="px-2.5 py-2 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 rounded-lg text-sm font-bold text-gray-800 dark:text-gray-200 transition-colors"
            >
              +1
            </button>
            <span className="text-xs text-gray-500 dark:text-gray-400 tabular-nums">
              ~{estFundas} fundas
            </span>
          </div>
        </div>

        {/* Selector de Chofer con Ficha Técnica */}
        <div className="md:col-span-7">
          <label className="block text-[11px] font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-1.5">
            Conductor Asignado
          </label>
          <button
            type="button"
            onClick={onOpenDriverModal}
            className={`w-full text-left px-3.5 py-2.5 rounded-lg border transition-colors flex items-center justify-between gap-3 focus:outline-none focus:ring-2 focus:ring-blue-500/40 ${
              selectedDriver
                ? "border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900/60 hover:border-blue-400 dark:hover:border-blue-500"
                : "border-amber-400/80 dark:border-amber-500/70 bg-amber-50/50 dark:bg-amber-950/20 hover:bg-amber-50 dark:hover:bg-amber-950/35"
            }`}
          >
            {selectedDriver ? (
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[11px] font-semibold px-1.5 py-0.5 rounded bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200">
                    {driverCode}
                  </span>
                  <span className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                    {selectedDriver.names} {selectedDriver.lastNames}
                  </span>
                  {activeTrip ? (
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300">
                      <Navigation className="w-2.5 h-2.5" />
                      En ruta
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300">
                      <CheckCircle2 className="w-2.5 h-2.5" />
                      Disponible
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500 dark:text-gray-400 tabular-nums">
                  <span>
                    {vehicleSummary || "Vehículo"}{" "}
                    {selectedDriver.vehicle?.plateNumber && (
                      <span className="font-mono text-gray-700 dark:text-gray-300">
                        ({selectedDriver.vehicle.plateNumber})
                      </span>
                    )}
                  </span>
                  <span>
                    Cap:{" "}
                    <strong className="text-gray-800 dark:text-gray-200">
                      {driverCapacity > 0 ? `${driverCapacity.toFixed(2)} t` : "N/A"}
                    </strong>
                  </span>
                  {exceedsCapacity && (
                    <span className="inline-flex items-center gap-1 text-red-600 dark:text-red-400 font-medium">
                      <AlertTriangle className="w-3 h-3" />
                      Excede por {(truck.totalTons - driverCapacity).toFixed(2)} t
                    </span>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-amber-700 dark:text-amber-300">
                <UserPlus className="w-4 h-4 shrink-0" />
                <span className="text-sm font-medium">
                  Seleccionar Conductor Obligatorio
                </span>
              </div>
            )}

            <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
          </button>
        </div>
      </div>
    </div>
  );
};