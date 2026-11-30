import React from "react";

export interface DeliveryInfoData {
  clientName?: string;
  clientPhone?: string;
  addressDescription: string;
  additionalInfo?: string;
}

interface Props {
  data: DeliveryInfoData;
}

export const DeliveryInfoWindowContent: React.FC<Props> = ({ data }) => {
  return (
    <div className="p-2 max-w-xs">
      <h4 className="font-bold text-gray-900">Punto de Entrega</h4>
      {data.clientName && (
        <p className="text-sm text-gray-700 mt-1">
          <strong>Cliente:</strong> {data.clientName}
        </p>
      )}
      {data.clientPhone && (
        <p className="text-sm text-gray-700">
          <strong>Teléfono:</strong> {data.clientPhone}
        </p>
      )}
      <p className="text-sm text-gray-700 mt-1">
        <strong>Dirección:</strong> {data.addressDescription}
      </p>
      {data.additionalInfo && (
        <p className="text-sm text-blue-700 mt-1">
          ℹ️ <strong>Referencia:</strong> {data.additionalInfo}
        </p>
      )}
    </div>
  );
};
