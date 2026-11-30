'use client';

import React, { useContext } from 'react';
import dynamic from 'next/dynamic';
import { Modal } from '@/components/ui/modal';
import Button from '@/components/ui/button/Button';
import { ServiceOrder, EditableDelivery, Address, OrderTracking } from '../types';
import { User } from '@/services/usersService';
import { OrderTripsProgressCard, TripItem } from '../../logistics/OrderTripsProgressCard';
import { formatRD } from '@/utils/currencyUtils';
import { OrderDeliveriesEditSection } from './OrderDeliveriesEditSection';
import { AuthContext } from '@/context/authContext';
import { isAssistedOrder, isAssistedOrderCreator } from '@/utils/orderAssistedUtils';

const TripMap = dynamic(() => import('@/components/TripMap'), {
  ssr: false,
  loading: () => <div className="h-[260px] w-full animate-pulse rounded-xl bg-gray-100 dark:bg-gray-800" />,
});

interface OrderDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedOrder: ServiceOrder | null;
  orderTrips: TripItem[];
  drivers: User[];
  isSeller: boolean;
  isEditingDetails: boolean;
  setIsEditingDetails: (val: boolean) => void;
  editedDeliveryType: string;
  setEditedDeliveryType: (val: string) => void;
  editedDeliveries: EditableDelivery[];
  onUpdateDeliveryAddress: (address: Address) => void;
  onOpenAddAddressModal: () => void;
  onSaveDetails: () => void;
  onCancelDetails?: () => void;
  onEdit: () => void;
  orderTracking: OrderTracking | null;
  onOpenReceipt: (url: string, num: number | string) => void;
  onOpenPlanner: (order: ServiceOrder) => void;
  onAssignDriver: (trip: TripItem) => void;
  onCompletePickup: () => void;
  loading: boolean;
}

export const OrderDetailModal: React.FC<OrderDetailModalProps> = ({
  isOpen,
  onClose,
  selectedOrder,
  orderTrips,
  drivers,
  isSeller,
  isEditingDetails,
  setIsEditingDetails,
  editedDeliveryType,
  setEditedDeliveryType,
  editedDeliveries,
  onUpdateDeliveryAddress,
  onOpenAddAddressModal,
  onSaveDetails,
  onCancelDetails,
  onEdit,
  orderTracking,
  onOpenReceipt,
  onOpenPlanner,
  onAssignDriver,
  onCompletePickup,
  loading,
}) => {
  const { user: authUser } = useContext(AuthContext);

  if (!selectedOrder) return null;

  const shouldShowAssisted = isAssistedOrder(selectedOrder) && !isAssistedOrderCreator(authUser, selectedOrder);

  const calculateTotal = (items: ServiceOrder['items']) =>
    (items || []).reduce((acc, item) => acc + (item.subtotal || 0), 0);

  const effectiveDeliveryType = isEditingDetails
    ? (editedDeliveryType || selectedOrder.deliveryType)
    : selectedOrder.deliveryType;

  return (
    <Modal isOpen={isOpen} onClose={onClose} className="max-w-3xl">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg max-h-[85vh] flex flex-col overflow-hidden">
        {/* Encabezado fijo siempre visible con botones Guardar / Cancelar */}
        <div className="flex items-center justify-between border-b border-gray-200 dark:border-gray-700 px-6 py-4 shrink-0 bg-white dark:bg-gray-800 z-10">
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              Detalle de Orden #{selectedOrder.orderNumber}
            </h2>
            <p className="text-xs text-gray-500">ID: {selectedOrder.id}</p>
          </div>
          <div className="flex items-center gap-2 mr-12 sm:mr-14">
            {!isSeller && (
              isEditingDetails ? (
                <>
                  <Button onClick={onSaveDetails} variant="primary" size="sm" disabled={loading}>Guardar</Button>
                  <Button onClick={onCancelDetails || (() => setIsEditingDetails(false))} variant="outline" size="sm" disabled={loading}>Cancelar</Button>
                </>
              ) : (
                <Button onClick={onEdit} variant="primary" size="sm">Editar</Button>
              )
            )}
          </div>
        </div>

        {/* Cuerpo scrolleable */}
        <div className="p-6 overflow-y-auto flex-1">

        {/* Alerta de Riesgo IA */}
        {selectedOrder.aiRiskFlag && (
          <div className="mb-4 p-3 bg-red-100 dark:bg-red-950/40 border border-red-300 dark:border-red-800 rounded-lg flex items-center gap-2 text-red-800 dark:text-red-200 text-xs">
            <span className="text-lg">⚠️</span>
            <div>
              <p className="font-bold">Alerta de Seguridad: Contenido alterado con IA</p>
              <p>Revisa minuciosamente el comprobante de pago bancario adjunto.</p>
            </div>
          </div>
        )}

        {/* Grid Info Cliente & Resumen */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5 text-xs text-gray-700 dark:text-gray-300">
          <div className="space-y-1.5 p-3 rounded-lg bg-gray-50 dark:bg-gray-700/40 border border-gray-200 dark:border-gray-700">
            <h3 className="font-bold text-sm text-gray-900 dark:text-white mb-2">Información del Cliente</h3>
            <p><span className="font-semibold">Nombre:</span> {selectedOrder.userNames} {selectedOrder.userLastNames}</p>
            <p>
              <span className="font-semibold">Teléfono:</span>{' '}
              {selectedOrder.userPhone ? (
                <a href={`tel:${selectedOrder.userPhone}`} className="text-blue-600 hover:underline">
                  {selectedOrder.userPhone}
                </a>
              ) : 'No disponible'}
            </p>

            {shouldShowAssisted && (
              <div className="my-2 p-2.5 rounded-lg bg-indigo-50/80 dark:bg-indigo-950/40 border border-indigo-200/80 dark:border-indigo-800/60">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-indigo-800 dark:text-indigo-300 uppercase tracking-wide">
                    🤝 Venta Asistida
                  </span>
                  <span className="text-[10px] font-semibold text-indigo-600 dark:text-indigo-400 capitalize">
                    {selectedOrder.createdByRole === 'seller' ? 'Vendedor' : 'Administrador'}
                  </span>
                </div>
                <p className="text-xs font-semibold text-gray-900 dark:text-white mt-1">
                  {selectedOrder.createdByName || 'Personal Autorizado'}
                </p>
                {selectedOrder.createdByPhone && (
                  <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">
                    Tel: <a href={`tel:${selectedOrder.createdByPhone}`} className="text-blue-600 hover:underline font-medium">{selectedOrder.createdByPhone}</a>
                  </p>
                )}
              </div>
            )}

            {isEditingDetails ? (
              <div className="pt-1">
                <span className="font-semibold block mb-1">Tipo Entrega:</span>
                <div className="inline-flex rounded-lg border border-gray-200 dark:border-gray-700 p-0.5 bg-gray-100 dark:bg-gray-800">
                  <button
                    type="button"
                    onClick={() => setEditedDeliveryType('domicilio')}
                    className={`px-3 py-1 text-xs font-semibold rounded-md transition ${
                      effectiveDeliveryType === 'domicilio'
                        ? 'bg-orange-500 text-white shadow-xs'
                        : 'text-gray-600 dark:text-gray-300 hover:text-gray-900'
                    }`}
                  >
                    🚚 Domicilio
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditedDeliveryType('almacen')}
                    className={`px-3 py-1 text-xs font-semibold rounded-md transition ${
                      effectiveDeliveryType === 'almacen'
                        ? 'bg-orange-500 text-white shadow-xs'
                        : 'text-gray-600 dark:text-gray-300 hover:text-gray-900'
                    }`}
                  >
                    🏬 Almacén
                  </button>
                </div>
              </div>
            ) : (
              <p>
                <span className="font-semibold">Tipo Entrega:</span>{' '}
                <span className="capitalize font-medium">
                  {selectedOrder.deliveryType === 'almacen' ? '🏬 Retiro en Almacén' : '🚚 A Domicilio'}
                </span>
              </p>
            )}
          </div>

          <div className="space-y-1.5 p-3 rounded-lg bg-gray-50 dark:bg-gray-700/40 border border-gray-200 dark:border-gray-700">
            <h3 className="font-bold text-sm text-gray-900 dark:text-white mb-2">Resumen Financiero</h3>
            <p><span className="font-semibold">Fecha:</span> {new Date(selectedOrder.createdAt).toLocaleDateString()}</p>
            <p><span className="font-semibold">Total:</span> <strong className="text-gray-900 dark:text-white text-sm tabular-nums">{formatRD(calculateTotal(selectedOrder.items))}</strong></p>
            <p><span className="font-semibold">Método Pago:</span> <span className="capitalize font-medium">{selectedOrder.paymentMethod === 'credit' ? 'Crédito' : 'Transferencia'}</span></p>
            {selectedOrder.bankReferenceNumber && (
              <p><span className="font-semibold">Ref. Bancaria:</span> <span className="font-mono font-semibold text-blue-600 dark:text-blue-400">{selectedOrder.bankReferenceNumber}</span></p>
            )}
            {selectedOrder.paymentMethod === 'credit' && selectedOrder.creditNote && (
              <div className="mt-2 p-2 rounded bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs">
                <span className="font-bold text-amber-800 dark:text-amber-300">Condición de Crédito:</span>
                <p className="text-amber-900 dark:text-amber-200 mt-0.5">{selectedOrder.creditNote}</p>
              </div>
            )}
            {(selectedOrder.receiptUrl || selectedOrder.transferReceipt) && (
              <button
                type="button"
                onClick={() => onOpenReceipt(selectedOrder.receiptUrl || selectedOrder.transferReceipt || '', selectedOrder.orderNumber)}
                className="mt-2 text-xs font-semibold text-orange-600 hover:underline inline-block"
              >
                🧾 Ver Comprobante Bancario
              </button>
            )}
          </div>
        </div>

        {/* Comentarios de Entrega si existen */}
        {selectedOrder.comments && (
          <div className="mb-4 p-3 rounded-lg bg-gray-50 dark:bg-gray-700/40 border border-gray-200 dark:border-gray-700 text-xs">
            <span className="font-bold text-gray-700 dark:text-gray-300">💬 Comentarios / Instrucciones de Entrega:</span>
            <p className="text-gray-900 dark:text-white mt-1">{selectedOrder.comments}</p>
          </div>
        )}

        {/* Lista de Productos */}
        <div className="mb-5">
          <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-2">Productos ({selectedOrder.items.length})</h3>
          <ul className="space-y-2">
            {selectedOrder.items.map((item, idx) => (
              <li key={idx} className="p-3 bg-gray-50 dark:bg-gray-700/40 rounded-lg border border-gray-200 dark:border-gray-700 flex justify-between items-center text-xs">
                <div>
                  <p className="font-bold text-gray-900 dark:text-white">{item.name}</p>
                  <p className="text-gray-500">Cantidad: {item.quantity} {item.unit}</p>
                </div>
                <div className="font-bold tabular-nums text-gray-900 dark:text-white">
                  {formatRD(item.subtotal)}
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Dirección de Entrega (solo si es a domicilio) */}
        {effectiveDeliveryType === 'domicilio' && (
          <OrderDeliveriesEditSection
            deliveries={editedDeliveries}
            isEditing={isEditingDetails}
            onUpdateDeliveryAddress={onUpdateDeliveryAddress}
            onOpenAddAddressModal={onOpenAddAddressModal}
          />
        )}

        {/* Tarjeta de Progreso de Viajes */}
        <div className="mb-5">
          <OrderTripsProgressCard
            orderStatus={selectedOrder.status}
            deliveryType={effectiveDeliveryType}
            totalTons={Number(selectedOrder.totalTons || selectedOrder.pendingBalance) || calculateTotal(selectedOrder.items) / 500}
            deliveredTons={Number(selectedOrder.deliveredTons) || 0}
            trips={orderTrips}
            drivers={drivers}
            onOpenPlanner={() => onOpenPlanner(selectedOrder)}
            onAssignDriver={onAssignDriver}
            onCompletePickup={onCompletePickup}
            isProcessing={loading}
            isEditing={isEditingDetails}
          />
        </div>

        {/* Mapa de Ubicación (solo para entregas a domicilio) */}
        {effectiveDeliveryType !== 'almacen' && (() => {
          const trackingInfo = orderTracking?.tracking || orderTracking;
          const loc = trackingInfo?.location;
          const currentDriverLoc = loc?.latitude && loc?.longitude
            ? { lat: Number(loc.latitude), lng: Number(loc.longitude) }
            : loc?.lat && loc?.lng
            ? { lat: Number(loc.lat), lng: Number(loc.lng) }
            : null;

          return (
            <div className="mb-4">
              <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-2">Ubicación de Despacho</h3>
              <div className="rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700">
                <TripMap
                  tripId={trackingInfo?.trip?.id || trackingInfo?.tripId}
                  driverLocation={currentDriverLoc}
                  driverInfo={trackingInfo?.driver}
                  deliveries={selectedOrder.deliveries?.map((d) => ({
                    address: d.address,
                    userId: selectedOrder.userId,
                    userNames: selectedOrder.userNames,
                    userLastNames: selectedOrder.userLastNames,
                    userPhone: '',
                  })) || []}
                  height="260px"
                />
              </div>
            </div>
          );
        })()}
        </div>
      </div>
    </Modal>
  );
};
