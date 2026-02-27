"use client";

import { format } from "date-fns";
import { ko } from "date-fns/locale";
import { Plus, Clock, MapPin, X } from "lucide-react";
import type { CalendarEvent } from "@/lib/types";

interface DayDetailProps {
  date: Date;
  events: CalendarEvent[];
  onClose: () => void;
  onAddEvent: () => void;
  onSelectEvent: (event: CalendarEvent) => void;
}

export default function DayDetail({
  date,
  events,
  onClose,
  onAddEvent,
  onSelectEvent,
}: DayDetailProps) {
  return (
    <div className="bg-white border-l border-gray-200 w-80 flex flex-col h-full">
      <div className="p-4 border-b border-gray-100 flex items-center justify-between">
        <div>
          <div className="text-lg font-bold text-gray-800">
            {format(date, "M월 d일", { locale: ko })}
          </div>
          <div className="text-sm text-gray-500">
            {format(date, "EEEE", { locale: ko })}
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={onAddEvent}
            className="p-2 hover:bg-blue-50 rounded-full transition-colors text-blue-600"
            title="일정 추가"
          >
            <Plus size={20} />
          </button>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-400"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin p-4">
        {events.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-300 text-4xl mb-3">📅</div>
            <p className="text-gray-400 text-sm">일정이 없습니다</p>
            <button
              onClick={onAddEvent}
              className="mt-3 text-sm text-blue-600 hover:text-blue-700 font-medium"
            >
              + 새 일정 추가
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            {events.map((event) => (
              <button
                key={event.id}
                onClick={() => onSelectEvent(event)}
                className="w-full text-left p-3 rounded-xl border border-gray-100 hover:border-blue-200 hover:bg-blue-50/30 transition-all group"
              >
                <div className="flex items-start gap-3">
                  <div
                    className="w-1 h-full min-h-[40px] rounded-full flex-shrink-0 mt-0.5"
                    style={{ backgroundColor: event.color || "#2563eb" }}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-gray-800 truncate group-hover:text-blue-700">
                      {event.title}
                    </div>
                    {!event.allDay && (
                      <div className="flex items-center gap-1 text-xs text-gray-500 mt-1">
                        <Clock size={12} />
                        <span>
                          {format(new Date(event.start), "HH:mm")} -{" "}
                          {format(new Date(event.end), "HH:mm")}
                        </span>
                      </div>
                    )}
                    {event.allDay && (
                      <div className="text-xs text-gray-500 mt-1">종일</div>
                    )}
                    {event.location && (
                      <div className="flex items-center gap-1 text-xs text-gray-400 mt-0.5">
                        <MapPin size={12} />
                        <span className="truncate">{event.location}</span>
                      </div>
                    )}
                    {event.isBooking && (
                      <span className="inline-block mt-1.5 text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">
                        예약
                      </span>
                    )}
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
