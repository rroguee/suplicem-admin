"use client";
import React, { useState, useRef, useEffect } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import esLocale from "@fullcalendar/core/locales/es";
import {
  EventInput,
  DateSelectArg,
  EventClickArg,
  EventContentArg,
} from "@fullcalendar/core";
import { useModal } from "@/hooks/useModal";
import { CalendarEventModal } from "./CalendarEventModal";

export interface CalendarEvent extends EventInput {
  extendedProps: {
    calendar: string;
  };
}

const LOCAL_STORAGE_KEY = "suplicem_admin_calendar_events";

const DEFAULT_EVENTS: CalendarEvent[] = [
  {
    id: "1",
    title: "Conferencia de Proveedores",
    start: new Date().toISOString().split("T")[0],
    extendedProps: { calendar: "Danger" },
  },
  {
    id: "2",
    title: "Reunión de Despacho",
    start: new Date(Date.now() + 86400000).toISOString().split("T")[0],
    extendedProps: { calendar: "Success" },
  },
  {
    id: "3",
    title: "Mantenimiento de Flota",
    start: new Date(Date.now() + 172800000).toISOString().split("T")[0],
    end: new Date(Date.now() + 259200000).toISOString().split("T")[0],
    extendedProps: { calendar: "Primary" },
  },
];

const Calendar: React.FC = () => {
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [eventTitle, setEventTitle] = useState("");
  const [eventStartDate, setEventStartDate] = useState("");
  const [eventEndDate, setEventEndDate] = useState("");
  const [eventLevel, setEventLevel] = useState("Primary");
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const calendarRef = useRef<FullCalendar>(null);
  const { isOpen, openModal, closeModal } = useModal();

  useEffect(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setEvents(parsed);
          return;
        }
      }
    } catch (e) {}
    setEvents(DEFAULT_EVENTS);
  }, []);

  const handleDateSelect = (selectInfo: DateSelectArg) => {
    resetModalFields();
    setEventStartDate(selectInfo.startStr);
    setEventEndDate(selectInfo.endStr || selectInfo.startStr);
    openModal();
  };

  const handleEventClick = (clickInfo: EventClickArg) => {
    const event = clickInfo.event;
    setSelectedEvent(event as unknown as CalendarEvent);
    setEventTitle(event.title);
    const startStr = event.startStr
      ? event.startStr.split("T")[0]
      : event.start?.toISOString().split("T")[0] || "";
    const endStr = event.endStr
      ? event.endStr.split("T")[0]
      : event.end?.toISOString().split("T")[0] || "";
    setEventStartDate(startStr);
    setEventEndDate(endStr);
    setEventLevel(event.extendedProps?.calendar || "Primary");
    openModal();
  };

  const handleAddOrUpdateEvent = () => {
    if (!eventTitle.trim()) return;

    if (selectedEvent) {
      setEvents((prevEvents) => {
        const updated = prevEvents.map((event) =>
          String(event.id) === String(selectedEvent.id)
            ? {
                ...event,
                title: eventTitle.trim(),
                start: eventStartDate,
                end: eventEndDate || undefined,
                extendedProps: { calendar: eventLevel },
              }
            : event
        );
        try {
          localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
        } catch (e) {}
        return updated;
      });
    } else {
      const newEvent: CalendarEvent = {
        id: Date.now().toString(),
        title: eventTitle.trim(),
        start: eventStartDate,
        end: eventEndDate || undefined,
        allDay: true,
        extendedProps: { calendar: eventLevel },
      };
      setEvents((prevEvents) => {
        const updated = [...prevEvents, newEvent];
        try {
          localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
        } catch (e) {}
        return updated;
      });
    }
    closeModal();
    resetModalFields();
  };

  const handleDeleteEvent = () => {
    if (!selectedEvent) return;
    setEvents((prevEvents) => {
      const updated = prevEvents.filter(
        (event) => String(event.id) !== String(selectedEvent.id)
      );
      try {
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
    closeModal();
    resetModalFields();
  };

  const resetModalFields = () => {
    setEventTitle("");
    setEventStartDate("");
    setEventEndDate("");
    setEventLevel("Primary");
    setSelectedEvent(null);
  };

  return (
    <div className="rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]">
      <div className="custom-calendar">
        <FullCalendar
          ref={calendarRef}
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
          initialView="dayGridMonth"
          locale={esLocale}
          locales={[esLocale]}
          headerToolbar={{
            left: "prev,next addEventButton",
            center: "title",
            right: "dayGridMonth,timeGridWeek,timeGridDay",
          }}
          buttonText={{
            today: "Hoy",
            month: "Mes",
            week: "Semana",
            day: "Día",
          }}
          events={events}
          selectable={true}
          select={handleDateSelect}
          eventClick={handleEventClick}
          eventContent={renderEventContent}
          customButtons={{
            addEventButton: {
              text: "Nuevo Evento +",
              click: () => {
                resetModalFields();
                setEventStartDate(new Date().toISOString().split("T")[0]);
                openModal();
              },
            },
          }}
        />
      </div>

      <CalendarEventModal
        isOpen={isOpen}
        onClose={closeModal}
        selectedEvent={selectedEvent}
        eventTitle={eventTitle}
        setEventTitle={setEventTitle}
        eventStartDate={eventStartDate}
        setEventStartDate={setEventStartDate}
        eventEndDate={eventEndDate}
        setEventEndDate={setEventEndDate}
        eventLevel={eventLevel}
        setEventLevel={setEventLevel}
        onSave={handleAddOrUpdateEvent}
        onDelete={handleDeleteEvent}
      />
    </div>
  );
};

const renderEventContent = (eventInfo: EventContentArg) => {
  const colorClass = `fc-bg-${(eventInfo.event.extendedProps.calendar || "primary").toLowerCase()}`;
  return (
    <div className={`event-fc-color flex fc-event-main ${colorClass} p-1 rounded-sm`}>
      <div className="fc-daygrid-event-dot"></div>
      <div className="fc-event-time">{eventInfo.timeText}</div>
      <div className="fc-event-title font-medium">{eventInfo.event.title}</div>
    </div>
  );
};

export default Calendar;
