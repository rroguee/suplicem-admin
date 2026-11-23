"use client";

import React from "react";
import dynamic from "next/dynamic";
import Label from "@/components/form/Label";
import Input from "@/components/form/input/InputField";
import { Plus, Trash2, MapPin } from "lucide-react";
import { ClientAddressItem } from "@/hooks/useCreateUserModal";

const AddressPicker = dynamic(() => import("@/hooks/AddressPicker"), {
  ssr: false,
  loading: () => <div className="h-10 w-full animate-pulse rounded-lg bg-gray-100 dark:bg-gray-800" />,
});

interface Props {
  addresses: ClientAddressItem[];
  onAddAddress: () => void;
  onRemoveAddress: (index: number) => void;
  onUpdatePlace: (
    index: number,
    place: { placeId: string; description: string; latitude: number; longitude: number }
  ) => void;
  onUpdateInfo: (index: number, info: string) => void;
}

export const CreateUserAddressesSection: React.FC<Props> = ({
  addresses,
  onAddAddress,
  onRemoveAddress,
  onUpdatePlace,
  onUpdateInfo,
}) => {
  return (
    <div className="space-y-3 pt-2">
      <div className="flex items-center justify-between">
        <Label>Direcciones de Entrega (Opcional)</Label>
        <button
          type="button"
          onClick={onAddAddress}
          className="text-xs font-semibold text-orange-600 hover:text-orange-700 dark:text-orange-400 flex items-center gap-1 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" /> Agregar Dirección
        </button>
      </div>

      {addresses.length === 0 ? (
        <div className="p-3 border border-dashed border-gray-300 dark:border-gray-700 rounded-lg text-center bg-gray-50/50 dark:bg-gray-800/30">
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
            No se han agregado direcciones para este cliente.
          </p>
          <button
            type="button"
            onClick={onAddAddress}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-orange-600 bg-orange-50 dark:bg-orange-950/40 dark:text-orange-400 rounded-lg hover:bg-orange-100 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> + Agregar Dirección Inicial
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {addresses.map((addr, idx) => (
            <div
              key={idx}
              className="p-3 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50/50 dark:bg-gray-800/30 space-y-2"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-orange-500" />
                  Dirección #{idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() => onRemoveAddress(idx)}
                  className="text-xs text-red-500 hover:text-red-700 flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Eliminar
                </button>
              </div>

              <AddressPicker
                initialValue={addr.description}
                onPlaceSelected={(place) => onUpdatePlace(idx, place)}
              />

              <Input
                type="text"
                placeholder="Información adicional (ej. Apto 402, frente a Supermercado)"
                value={addr.additionalInfo || ""}
                onChange={(e) => onUpdateInfo(idx, e.target.value)}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
