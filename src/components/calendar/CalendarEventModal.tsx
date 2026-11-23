"use client";

import React from "react";
import { Modal } from "@/components/ui/modal";
import { CalendarEvent } from "./Calendar";

export const COLOR_OPTIONS = [
  { label: "Urgente", value: "Danger", colorClass: "danger" },
  { label: "Despacho", value: "Success", colorClass: "success" },
  { label: "Normal", value: "Primary", colorClass: "primary" },
  { label: "Atención", value: "Warning", colorClass: "warning" },
];

interface Props {
  isOpen: boolean;
  onClose: () => void;
  selectedEvent: CalendarEvent | null;
  eventTitle: string;
  setEventTitle: (val: string) => void;
  eventStartDate: string;
  setEventStartDate: (val: string) => void;
  eventEndDate: string;
  setEventEndDate: (val: string) => void;
  eventLevel: string;
  setEventLevel: (val: string) => void;
  onSave: () => void;
  onDelete: () => void;
}

export const CalendarEventModal: React.FC<Props> = ({
  isOpen,
  onClose,
  selectedEvent,
  eventTitle,
  setEventTitle,
  eventStartDate,
  setEventStartDate,
  eventEndDate,
  setEventEndDate,
  eventLevel,
  setEventLevel,
  onSave,
  onDelete,
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} className="max-w-[650px] p-6 lg:p-8">
      <div className="flex flex-col px-1 overflow-y-auto custom-scrollbar">
        <div>
          <h5 className="mb-1 font-bold text-gray-900 text-lg dark:text-white/90 lg:text-xl">
            {selectedEvent ? "Editar Evento" : "Nuevo Evento"}
          </h5>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Programa y gestiona entregas, reuniones o recordatorios operativos.
          </p>
        </div>

        <div className="mt-6 space-y-5">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-700 dark:text-gray-300">
              Título del Evento
            </label>
            <input
              id="event-title"
              type="text"
              placeholder="Ej: Despacho a obra Santiago"
              value={eventTitle}
              onChange={(e) => setEventTitle(e.target.value)}
              className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50/70 px-3.5 text-xs text-gray-900 placeholder:text-gray-400 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20 dark:border-gray-700 dark:bg-gray-800 dark:text-white transition-all shadow-xs"
            />
          </div>

          <div>
            <label className="block mb-2 text-xs font-semibold uppercase tracking-wider text-gray-700 dark:text-gray-300">
              Prioridad / Categoría
            </label>
            <div className="flex flex-wrap items-center gap-4">
              {COLOR_OPTIONS.map((opt) => (
                <label
                  key={opt.value}
                  htmlFor={`modal${opt.value}`}
                  className="flex items-center text-xs font-medium text-gray-700 dark:text-gray-300 cursor-pointer"
                >
                  <input
                    type="radio"
                    name="event-level"
                    value={opt.value}
                    id={`modal${opt.value}`}
                    checked={eventLevel === opt.value}
                    onChange={() => setEventLevel(opt.value)}
                    className="h-4 w-4 text-orange-600 focus:ring-orange-500 border-gray-300 mr-2"
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-700 dark:text-gray-300">
                Fecha de Inicio
              </label>
              <input
                id="event-start-date"
                type="date"
                value={eventStartDate}
                onChange={(e) => setEventStartDate(e.target.value)}
                className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50/70 px-3.5 text-xs text-gray-900 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20 dark:border-gray-700 dark:bg-gray-800 dark:text-white transition-all shadow-xs"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-700 dark:text-gray-300">
                Fecha de Fin
              </label>
              <input
                id="event-end-date"
                type="date"
                value={eventEndDate}
                onChange={(e) => setEventEndDate(e.target.value)}
                className="h-10 w-full rounded-lg border border-gray-200 bg-gray-50/70 px-3.5 text-xs text-gray-900 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20 dark:border-gray-700 dark:bg-gray-800 dark:text-white transition-all shadow-xs"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between mt-6 pt-3 border-t border-gray-100 dark:border-gray-800">
          <div>
            {selectedEvent && (
              <button
                onClick={onDelete}
                type="button"
                className="px-3.5 py-2 text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 dark:bg-red-950/40 dark:text-red-400 dark:hover:bg-red-900/50 rounded-lg transition-all cursor-pointer"
              >
                Eliminar Evento
              </button>
            )}
          </div>
          <div className="flex items-center gap-2.5">
            <button
              onClick={onClose}
              type="button"
              className="px-4 py-2 text-xs font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700 rounded-lg transition-all cursor-pointer"
            >
              Cancelar
            </button>
            <button
              onClick={onSave}
              type="button"
              disabled={!eventTitle.trim()}
              className="px-4 py-2 text-xs font-semibold text-white bg-orange-600 hover:bg-orange-700 disabled:opacity-50 rounded-lg shadow-xs transition-all cursor-pointer"
            >
              {selectedEvent ? "Guardar Cambios" : "Agregar Evento"}
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
};
