import { useState, useEffect } from "react";
import { getAllTrips } from "@/services/tripsService";

export interface ActiveDriverTrip {
  id: string;
  tripNumber?: string;
  totalTons?: number;
  status?: string;
}

const ACTIVE_TRIP_STATUSES = new Set(["accepted", "started", "in_progress"]);

export function useActiveDriverTrips(enabled = true) {
  const [activeTripsByDriver, setActiveTripsByDriver] = useState<
    Record<string, ActiveDriverTrip>
  >({});

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;

    async function fetchActiveTrips() {
      try {
        const res = await getAllTrips({ limit: 100 });
        const trips = Array.isArray(res) ? res : res?.trips || [];
        const map: Record<string, ActiveDriverTrip> = {};

        for (const t of trips) {
          const driverUid = t.assignedDriverId || t.driverId;
          if (driverUid && ACTIVE_TRIP_STATUSES.has(t.status)) {
            map[driverUid] = {
              id: t.id,
              tripNumber: t.tripNumber,
              totalTons: Number(t.totalTons) || 0,
              status: t.status,
            };
          }
        }

        if (!cancelled) {
          setActiveTripsByDriver(map);
        }
      } catch {
        // Degradación segura: si falla, la asignación sigue operando sin bloquear la aprobación
      }
    }

    fetchActiveTrips();
    return () => {
      cancelled = true;
    };
  }, [enabled]);

  return { activeTripsByDriver };
}
