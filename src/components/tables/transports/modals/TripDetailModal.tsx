'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import { Modal } from '@/components/ui/modal';
import Button from '@/components/ui/button/Button';
import Badge from '@/components/ui/badge/Badge';
import CustomAlert from '@/components/CustomAlert';
import { useCustomAlert } from '@/hooks/useCustomAlert';
import { CancelTripModal } from './CancelTripModal';
import { TripOrdersList } from './TripOrdersList';
import { User, Phone } from 'lucide-react';
import { Trip } from '../types';

const TripMap = dynamic(() => import('@/components/TripMap'), {
  ssr: false,
  loading: () => <div className="h-[260px] w-full animate-pulse rounded-xl bg-gray-100 dark:bg-gray-800" />,
});

interface TripDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  trip: Trip | null;
  driverLocation: { lat: number; lng: number } | null;
  loading: boolean;
  error: string | null;
  onForceCompleteTrip?: (tripId: string) => Promise<{ success: boolean; message?: string }>;
  onCancelTrip?: (tripId: string, reason: string) => Promise<{ success: boolean; message?: string }>;
  actionLoading?: boolean;
}

const TRACKING_STEPS = ['Pendiente de iniciar', 'En camino', 'Completado'];

export const TripDetailModal: React.FC<TripDetailModalProps> = ({
  isOpen,
  onClose,
  trip,
  driverLocation,
  loading,
  error,
  onForceCompleteTrip,
  onCancelTrip,
  actionLoading = false,
}) => {
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const { alertConfig, showAlert, showSuccess, showError, closeAlert } = useCustomAlert();

  const canManageTrip = Boolean(
    trip &&
    trip.status !== 'completed' &&
    trip.status !== 'canceled' &&
    trip.status !== 'split' &&
    onForceCompleteTrip &&
    onCancelTrip
  );

  const handleConfirmComplete = () => {
    if (!trip || !onForceCompleteTrip) return;
    showAlert({
      type: 'warning',
      title: 'Completar Entrega Directamente',
      message: `¿Estás seguro de marcar el viaje ${trip.tripNumber} como completado y entregado? Esta acción actualizará los balances de entrega de las órdenes asociadas.`,
      confirmText: 'Sí, Completar Entrega',
      cancelText: 'Cancelar',
      onConfirm: async () => {
        closeAlert();
        const res = await onForceCompleteTrip(trip.id);
        if (res.success) {
          showSuccess({
            title: 'Viaje Completado',
            message: 'El viaje ha sido completado y entregado exitosamente.',
          });
        } else {
          showError({
            title: 'Error',
            message: res.message || 'No se pudo completar el viaje.',
          });
        }
      },
      onCancel: closeAlert,
    });
  };

  const handleCancelSubmit = async (reason: string) => {
    if (!trip || !onCancelTrip) return;
    const res = await onCancelTrip(trip.id, reason);
    setIsCancelModalOpen(false);
    if (res.success) {
      showSuccess({
        title: 'Viaje Cancelado',
        message: 'El viaje ha sido cancelado definitivamente y sus órdenes han sido liberadas.',
      });
    } else {
      showError({
        title: 'Error',
        message: res.message || 'No se pudo cancelar el viaje.',
      });
    }
  };

  const getStepCompleted = (step: string) => {
    if (!trip) return false;
    const stepIdx = TRACKING_STEPS.indexOf(step);
    let curIdx = 0;
    if (['started', 'in_progress', 'accepted'].includes(trip.status || '')) {
      curIdx = 1;
    } else if (trip.status === 'completed') {
      curIdx = 2;
    }
    return stepIdx <= curIdx;
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} className="max-w-3xl p-6 bg-white dark:bg-gray-900 rounded-2xl shadow-xl max-h-[88vh] overflow-y-auto">
      <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-3 mb-4">
        <div>
          <h3 className="text-xl font-bold text-gray-900 dark:text-white">
            Detalle del Viaje: {trip?.tripNumber || ''}
          </h3>
          <p className="text-xs text-gray-400 mt-0.5">ID: {trip?.id}</p>
        </div>
        {trip?.status && (
          <div className="mr-12 sm:mr-14">
            <Badge size="md" color={trip.status === 'completed' ? 'success' : trip.status === 'available' ? 'warning' : 'primary'}>
              {trip.status}
            </Badge>
          </div>
        )}
      </div>

      {loading && <p className="text-center py-8 text-xs text-gray-400">Cargando datos del viaje...</p>}
      {error && <p className="text-center py-8 text-xs text-red-500">{error}</p>}

      {!loading && !error && trip && (
        <div className="space-y-5">
          {/* Grid: Conductor & Seguimiento */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-3.5 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700">
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2">
                Conductor Asignado
              </h4>
              {trip.driver ? (
                <div className="text-xs space-y-1">
                  <div className="flex items-center gap-2 font-semibold text-gray-900 dark:text-white">
                    <User className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{trip.driver.names} {trip.driver.lastNames}</span>
                  </div>
                  {trip.driver.phone && (
                    <div className="flex items-center gap-2 text-gray-500">
                      <Phone className="w-3.5 h-3.5 text-gray-400" />
                      <span>{trip.driver.phone}</span>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-xs text-amber-600 italic">Sin conductor asignado para esta ruta.</p>
              )}
            </div>

            <div className="p-3.5 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700">
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2">
                Progreso de Ruta
              </h4>
              <div className="space-y-1.5">
                {TRACKING_STEPS.map((step, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-xs">
                    <div className={`w-2 h-2 rounded-full ${getStepCompleted(step) ? 'bg-emerald-500' : 'bg-gray-300 dark:bg-gray-600'}`} />
                    <span className={getStepCompleted(step) ? 'text-gray-900 dark:text-white font-medium' : 'text-gray-400'}>
                      {step}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Órdenes del Viaje */}
          <TripOrdersList orders={trip.orders} />

          {/* Mapa GPS */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2">
              Trayecto y Ubicación en Tiempo Real
            </h4>
            <div className="h-64 rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700">
              <TripMap
                tripId={trip.id}
                driverLocation={driverLocation}
                driverInfo={trip.driver}
                deliveries={trip.orders?.flatMap((o) =>
                  o.deliveries?.map((d) => ({
                    ...d,
                    userId: o.userId,
                    userNames: o.userNames,
                    userLastNames: o.userLastNames,
                    userPhone: o.userPhone,
                  })) || []
                ) || []}
              />
            </div>
          </div>
          {/* PIN de Entrega (Seguridad) */}
          {trip.deliveryPin && (
            <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 flex items-center justify-between text-xs">
              <span className="font-semibold text-gray-700 dark:text-gray-300">🔐 PIN de Entrega (Seguridad):</span>
              <span className="font-mono font-bold text-gray-900 dark:text-white text-sm tracking-wider">{trip.deliveryPin}</span>
            </div>
          )}

          {/* Motivo de Cancelación */}
          {trip.cancellationReason && (
            <div className="p-3 bg-rose-50 dark:bg-rose-950/40 rounded-xl border border-rose-200 dark:border-rose-900/60 text-xs text-rose-800 dark:text-rose-300">
              <p className="font-bold">Motivo de Cancelación:</p>
              <p className="mt-0.5">{trip.cancellationReason}</p>
              {(trip as any).canceledAt && (
                <p className="mt-1 text-[11px] opacity-80">Fecha: {new Date((trip as any).canceledAt).toLocaleString()}</p>
              )}
            </div>
          )}
        </div>
      )}

      <div className="flex flex-col sm:flex-row items-center justify-between gap-2 pt-4 mt-4 border-t border-gray-100 dark:border-gray-800">
        <div className="flex items-center gap-2 w-full sm:w-auto">
          {canManageTrip && (
            <>
              <Button
                size="sm"
                className="bg-emerald-600 hover:bg-emerald-700 text-white w-full sm:w-auto text-xs"
                onClick={handleConfirmComplete}
                disabled={actionLoading}
              >
                ✅ Completar Entrega
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="text-rose-600 border-rose-300 hover:bg-rose-50 dark:border-rose-800 dark:hover:bg-rose-950/40 w-full sm:w-auto text-xs"
                onClick={() => setIsCancelModalOpen(true)}
                disabled={actionLoading}
              >
                🛑 Cancelar Viaje
              </Button>
            </>
          )}
        </div>
        <Button size="sm" variant="outline" onClick={onClose} disabled={actionLoading} className="w-full sm:w-auto text-xs">
          Cerrar
        </Button>
      </div>

      <CustomAlert {...alertConfig} />

      {isCancelModalOpen && (
        <CancelTripModal
          isOpen={isCancelModalOpen}
          onClose={() => setIsCancelModalOpen(false)}
          onConfirm={handleCancelSubmit}
          loading={actionLoading}
        />
      )}
    </Modal>
  );
};
