"use client";

import { useMemo } from "react";
import {
  getCalendarDays,
  getEventsForDay,
  isSameMonth,
  isSameDay,
  isToday,
  format,
} from "@/lib/utils";
import type { CalendarEvent } from "@/lib/types";

interface CalendarProps {
  currentDate: Date;
  selectedDate: Date | null;
  events: CalendarEvent[];
  onSelectDate: (date: Date) => void;
  onSelectEvent: (event: CalendarEvent) => void;
}

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

export default function Calendar({
  currentDate,
  selectedDate,
  events,
  onSelectDate,
  onSelectEvent,
}: CalendarProps) {
  const days = useMemo(() => getCalendarDays(currentDate), [currentDate]);

  return (
    <div className="flex flex-col h-full">
      <div className="grid grid-cols-7 border-b border-gray-200">
        {WEEKDAYS.map((day, i) => (
          <div
            key={day}
            className={`py-3 text-center text-sm font-semibold ${
              i === 0 ? "text-red-500" : i === 6 ? "text-blue-500" : "text-gray-600"
            }`}
          >
            {day}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 flex-1 auto-rows-fr">
        {days.map((day, index) => {
          const dayEvents = getEventsForDay(events, day);
          const inMonth = isSameMonth(day, currentDate);
          const selected = selectedDate && isSameDay(day, selectedDate);
          const today = isToday(day);
          const dayOfWeek = day.getDay();

          return (
            <div
              key={index}
              onClick={() => onSelectDate(day)}
              className={`
                border-b border-r border-gray-100 p-1.5 cursor-pointer
                transition-colors duration-150 min-h-[90px] relative
                ${!inMonth ? "bg-gray-50/70" : "bg-white hover:bg-blue-50/40"}
                ${selected ? "bg-blue-50 ring-2 ring-blue-400 ring-inset z-10" : ""}
              `}
            >
              <div className="flex items-center justify-center mb-1">
                <span
                  className={`
                    inline-flex items-center justify-center w-7 h-7 text-sm rounded-full
                    ${today ? "bg-blue-600 text-white font-bold" : ""}
                    ${!today && !inMonth ? "text-gray-300" : ""}
                    ${!today && inMonth && dayOfWeek === 0 ? "text-red-500" : ""}
                    ${!today && inMonth && dayOfWeek === 6 ? "text-blue-500" : ""}
                    ${!today && inMonth && dayOfWeek !== 0 && dayOfWeek !== 6 ? "text-gray-700" : ""}
                    ${selected && !today ? "font-bold" : ""}
                  `}
                >
                  {format(day, "d")}
                </span>
              </div>
              <div className="space-y-0.5 overflow-hidden">
                {dayEvents.slice(0, 3).map((event) => (
                  <button
                    key={event.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectEvent(event);
                    }}
                    className={`
                      w-full text-left text-[11px] leading-tight px-1.5 py-0.5 rounded
                      truncate block font-medium
                      ${event.isBooking
                        ? "bg-green-100 text-green-800 hover:bg-green-200"
                        : "bg-blue-100 text-blue-800 hover:bg-blue-200"
                      }
                    `}
                    style={
                      event.color
                        ? { backgroundColor: event.color + "20", color: event.color }
                        : undefined
                    }
                  >
                    {!event.allDay && (
                      <span className="opacity-70">
                        {format(new Date(event.start), "HH:mm")}{" "}
                      </span>
                    )}
                    {event.title}
                  </button>
                ))}
                {dayEvents.length > 3 && (
                  <div className="text-[10px] text-gray-400 text-center">
                    +{dayEvents.length - 3}개 더보기
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
