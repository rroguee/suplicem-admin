'use client';

import { useState } from 'react';
import { NewAddressFormState } from '../modals/OrderAddAddressModal';
import { updateUserAddresses } from '@/services/usersService';
import { EditableDelivery, ServiceOrder } from '../types';

interface UseOrderAddressEditorProps {
  selectedOrder: ServiceOrder | null;
  clientAddresses: any[];
  setClientAddresses: React.Dispatch<React.SetStateAction<any[]>>;
  setEditedDeliveries: React.Dispatch<React.SetStateAction<EditableDelivery[]>>;
  showAlert: (config: any) => void;
}

export function useOrderAddressEditor({
  selectedOrder,
  clientAddresses,
  setClientAddresses,
  setEditedDeliveries,
  showAlert,
}: UseOrderAddressEditorProps) {
  const [isAddingNewAddress, setIsAddingNewAddress] = useState(false);
  const [newAddressData, setNewAddressData] = useState<NewAddressFormState>({
    description: '',
    recipientName: '',
    recipientDocument: '',
    recipientDocumentType: 'Cédula',
    additionalInfo: '',
    placeId: '',
    latitude: 0,
    longitude: 0,
    saveToProfile: true,
  });

  const handleUpdateDeliveryAddress = (address: any) => {
    setEditedDeliveries((prev) =>
      prev.map((d) => ({
        ...d,
        address,
      }))
    );
  };

  const handleSaveNewAddressSubmit = async () => {
    if (!newAddressData.description || !newAddressData.latitude) {
      showAlert({ type: 'warning', title: 'Dirección Incompleta', message: 'Selecciona una dirección válida del mapa.' });
      return;
    }

    const newAddr: any = {
      description: newAddressData.description,
      placeId: newAddressData.placeId || `addr-${Date.now()}`,
      latitude: newAddressData.latitude,
      longitude: newAddressData.longitude,
      additionalInfo: newAddressData.additionalInfo,
      recipientName:
        newAddressData.recipientName ||
        `${selectedOrder?.userNames || ''} ${selectedOrder?.userLastNames || ''}`.trim(),
      recipientDocument: newAddressData.recipientDocument,
      recipientDocumentType: newAddressData.recipientDocumentType,
    };

    const updatedAddrs = [newAddr, ...clientAddresses];
    setClientAddresses(updatedAddrs);

    setEditedDeliveries((prev) =>
      prev.map((d, idx) => ({
        ...d,
        address: idx === 0 ? newAddr : d.address,
        availableAddresses: updatedAddrs,
      }))
    );

    if (newAddressData.saveToProfile && selectedOrder?.userId) {
      updateUserAddresses(selectedOrder.userId, updatedAddrs).catch((err) =>
        console.error('Error al guardar dirección en perfil:', err)
      );
    }

    setIsAddingNewAddress(false);
    showAlert({ type: 'success', title: 'Dirección Agregada', message: 'Dirección agregada a la entrega.' });
  };

  return {
    isAddingNewAddress,
    setIsAddingNewAddress,
    newAddressData,
    setNewAddressData,
    handleUpdateDeliveryAddress,
    handleSaveNewAddressSubmit,
  };
}
