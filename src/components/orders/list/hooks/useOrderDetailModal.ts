'use client';

import { useState, useCallback } from 'react';
import { ServiceOrder, EditableDelivery, Address, OrderDelivery } from '../types';
import { getUserById } from '@/services/usersService';
import { completePickupOrder, updateOrderDeliveries } from '@/services/ordersService';
import { useOrderTripsPlanning } from './useOrderTripsPlanning';
import { useOrderTracking } from './useOrderTracking';
import { useOrderAddressEditor } from './useOrderAddressEditor';
import { ShowAlert } from '@/hooks/useCustomAlert';
import { getApiErrorMessage } from '@/utils/errorUtils';

interface UseOrderDetailModalProps {
  fetchOrders: () => Promise<void>;
  showAlert: ShowAlert;
  setGlobalLoading: (loading: boolean) => void;
}

export function useOrderDetailModal({
  fetchOrders,
  showAlert,
  setGlobalLoading,
}: UseOrderDetailModalProps) {
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<ServiceOrder | null>(null);
  const [isEditingDetails, setIsEditingDetails] = useState(false);
  const [editedDeliveryType, setEditedDeliveryType] = useState('');
  const [originalDeliveryType, setOriginalDeliveryType] = useState('');
  const [editedDeliveries, setEditedDeliveries] = useState<EditableDelivery[]>([]);
  const [originalDeliveries, setOriginalDeliveries] = useState<EditableDelivery[]>([]);
  const [clientAddresses, setClientAddresses] = useState<any[]>([]);

  const tripsPlanning = useOrderTripsPlanning();

  const { orderTracking, setOrderTracking, fetchOrderTrackingData } = useOrderTracking(
    selectedOrder?.id,
    selectedOrder?.status,
    isDetailModalOpen
  );

  const addressEditor = useOrderAddressEditor({
    selectedOrder,
    clientAddresses,
    setClientAddresses,
    setEditedDeliveries,
    showAlert,
  });

  const handleViewDetails = async (order: ServiceOrder) => {
    setSelectedOrder(order);
    setIsDetailModalOpen(true);
    setIsEditingDetails(false);
    fetchOrderTrackingData(order.id);
    tripsPlanning.fetchTripsForOrder(order.id);

    let userAddrs: Address[] = order.deliveryAddress ? [order.deliveryAddress] : [];
    if (order.userId) {
      try {
        const userRes = await getUserById(order.userId);
        if (userRes?.success && userRes.user?.addresses) {
          userAddrs = userRes.user.addresses;
        } else if (userRes?.addresses) {
          userAddrs = userRes.addresses;
        }
      } catch (err) {
        console.error('Error fetching user addresses:', err);
      }
    }
    setClientAddresses(userAddrs);

    const delType = order.deliveryType || 'almacen';
    setEditedDeliveryType(delType);
    setOriginalDeliveryType(delType);

    const initialDeliveries: EditableDelivery[] = (order.deliveries && order.deliveries.length > 0)
      ? order.deliveries.map((del, idx) => ({
          id: del.id || `delivery-${idx}`,
          productId: del.productId || order.items?.[0]?.productId || '',
          quantity: Number(del.quantity) || 0,
          unit: del.unit || order.items?.[0]?.unit || 'fundas',
          address: del.address || order.deliveryAddress || userAddrs[0] || {
            description: '',
            latitude: 0,
            longitude: 0,
            placeId: '',
          },
          availableAddresses: userAddrs,
        }))
      : [
          {
            id: 'delivery-0',
            productId: order.items?.[0]?.productId || '',
            quantity: order.items?.[0]?.quantity || 0,
            unit: order.items?.[0]?.unit || 'fundas',
            address: order.deliveryAddress || userAddrs[0] || {
              description: '',
              latitude: 0,
              longitude: 0,
              placeId: '',
            },
            availableAddresses: userAddrs,
          },
        ];

    setEditedDeliveries(initialDeliveries);
    setOriginalDeliveries(initialDeliveries);
  };

  const handleCancelEditing = useCallback(() => {
    tripsPlanning.resetTripsState();
    setEditedDeliveryType(originalDeliveryType);
    setEditedDeliveries(originalDeliveries);
    setIsEditingDetails(false);
  }, [tripsPlanning, originalDeliveryType, originalDeliveries]);

  const closeDetailModal = () => {
    setIsDetailModalOpen(false);
    setSelectedOrder(null);
    setOrderTracking(null);
    handleCancelEditing();
  };

  const handleSaveOrderDetails = async () => {
    if (!selectedOrder) return;
    try {
      setGlobalLoading(true);

      const deliveryTypeChanged = editedDeliveryType !== originalDeliveryType;
      const deliveriesChanged = JSON.stringify(editedDeliveries) !== JSON.stringify(originalDeliveries);
      const cleanDeliveries: OrderDelivery[] = editedDeliveries.map((d) => ({
        id: d.id,
        productId: d.productId,
        address: d.address,
        quantity: d.quantity,
        unit: d.unit,
      }));

      if (deliveryTypeChanged || (editedDeliveryType === 'domicilio' && deliveriesChanged)) {
        if (editedDeliveryType === 'domicilio') {
          for (const d of editedDeliveries) {
            if (!d.address?.placeId && !d.address?.description) {
              showAlert({ type: 'warning', title: 'Falta Dirección', message: 'Todas las entregas deben tener una dirección seleccionada.' });
              setGlobalLoading(false);
              return;
            }
            if (!d.quantity || d.quantity <= 0) {
              showAlert({ type: 'warning', title: 'Cantidad Inválida', message: 'Todas las entregas deben tener cantidad mayor a 0.' });
              setGlobalLoading(false);
              return;
            }
          }
        }

        const res = await updateOrderDeliveries(selectedOrder.id, editedDeliveryType, cleanDeliveries);
        if (!res?.success) {
          showAlert({ type: 'error', title: 'Error', message: res?.message || 'No se pudo actualizar las entregas.' });
          setGlobalLoading(false);
          return;
        }
      }

      await tripsPlanning.saveTripsOrAssignments(selectedOrder.id);
      showAlert({ type: 'success', title: 'Éxito', message: 'Cambios de la orden guardados correctamente.' });

      setSelectedOrder((prev) =>
        prev ? { ...prev, deliveryType: editedDeliveryType, deliveries: cleanDeliveries } : prev
      );

      setIsEditingDetails(false);
      setOriginalDeliveryType(editedDeliveryType);
      setOriginalDeliveries(editedDeliveries);
      fetchOrders();
      tripsPlanning.finalizeSavedTrips(selectedOrder.id);
    } catch (err: unknown) {
      showAlert({
        type: 'error',
        title: 'Error',
        message: getApiErrorMessage(err, 'Error al guardar los cambios.'),
      });
    } finally {
      setGlobalLoading(false);
    }
  };

  const handleCompletePickup = async () => {
    if (!selectedOrder) return;
    try {
      setGlobalLoading(true);
      const res = await completePickupOrder(selectedOrder.id);
      if (res.success) {
        showAlert({ type: 'success', title: 'Éxito', message: 'Retiro en almacén completado.' });
        fetchOrders();
        closeDetailModal();
      }
    } finally {
      setGlobalLoading(false);
    }
  };

  return {
    isDetailModalOpen,
    selectedOrder,
    orderTrips: tripsPlanning.orderTrips,
    orderTracking,
    isEditingDetails,
    editedDeliveryType,
    setEditedDeliveryType,
    editedDeliveries,
    isPlannerOpen: tripsPlanning.isPlannerOpen,
    setIsPlannerOpen: tripsPlanning.setIsPlannerOpen,
    orderForPlanning: tripsPlanning.orderForPlanning,
    setOrderForPlanning: tripsPlanning.setOrderForPlanning,
    tripForDriver: tripsPlanning.tripForDriver,
    isDriverModalOpen: tripsPlanning.isDriverModalOpen,
    setIsDriverModalOpen: tripsPlanning.setIsDriverModalOpen,
    isAddingNewAddress: addressEditor.isAddingNewAddress,
    setIsAddingNewAddress: addressEditor.setIsAddingNewAddress,
    newAddressData: addressEditor.newAddressData,
    setNewAddressData: addressEditor.setNewAddressData,
    handleViewDetails,
    closeDetailModal,
    setIsEditingDetails,
    handleCancelEditing,
    handleSaveOrderDetails,
    handleUpdateDeliveryAddress: addressEditor.handleUpdateDeliveryAddress,
    handleSaveNewAddressSubmit: addressEditor.handleSaveNewAddressSubmit,
    handleConfirmPlan: tripsPlanning.handleConfirmPlan,
    handleAssignDriverToTrip: tripsPlanning.handleAssignDriverToTrip,
    handleSelectDriverForTrip: tripsPlanning.handleSelectDriverForTrip,
    handleCompletePickup,
  };
}
