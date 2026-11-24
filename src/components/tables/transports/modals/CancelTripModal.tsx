'use client';

import React, { useState } from 'react';
import { Modal } from '@/components/ui/modal';
import Button from '@/components/ui/button/Button';

interface CancelTripModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => Promise<void>;
  loading?: boolean;
}

export const CancelTripModal: React.FC<CancelTripModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  loading = false,
}) => {
  const [reason, setReason] = useState('');
  const trimmed = reason.trim();
  const isValid = trimmed.length >= 5;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid || loading) return;
    await onConfirm(trimmed);
    setReason('');
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} className="max-w-md p-6 bg-white dark:bg-gray-900 rounded-2xl shadow-xl">
      <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
        Cancelar Viaje Definitivamente
      </h3>
      <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
        Debes ingresar una justificación (mínimo 5 caracteres) para cancelar este viaje. Las órdenes asociadas serán liberadas para reprogramación.
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Escribe el motivo de la cancelación..."
            rows={3}
            disabled={loading}
            className="w-full text-xs p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500 resize-none"
          />
          {trimmed.length > 0 && !isValid && (
            <p className="text-[11px] text-rose-500 mt-1">
              El motivo debe tener al menos 5 caracteres ({trimmed.length}/5).
            </p>
          )}
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button size="sm" variant="outline" onClick={onClose} disabled={loading} type="button">
            Volver
          </Button>
          <Button
            size="sm"
            className="bg-rose-600 hover:bg-rose-700 text-white"
            disabled={!isValid || loading}
            type="submit"
          >
            {loading ? 'Cancelando...' : 'Confirmar Cancelación'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
