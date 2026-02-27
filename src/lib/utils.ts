import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  format,
  isSameMonth,
  isSameDay,
  isToday,
  addMonths,
  subMonths,
  parseISO,
  setHours,
  setMinutes,
  addMinutes,
  isBefore,
  isAfter,
} from "date-fns";
import { ko } from "date-fns/locale";
import type { CalendarEvent, TimeSlot } from "./types";

export function getCalendarDays(date: Date): Date[] {
  const monthStart = startOfMonth(date);
  const monthEnd = endOfMonth(date);
  const calStart = startOfWeek(monthStart, { weekStartsOn: 0 });
  const calEnd = endOfWeek(monthEnd, { weekStartsOn: 0 });
  return eachDayOfInterval({ start: calStart, end: calEnd });
}

export function formatKorean(date: Date, formatStr: string): string {
  return format(date, formatStr, { locale: ko });
}

export function getEventsForDay(
  events: CalendarEvent[],
  day: Date
): CalendarEvent[] {
  return events.filter((event) => {
    const eventStart = parseISO(event.start);
    return isSameDay(eventStart, day);
  });
}

export function generateTimeSlots(
  date: Date,
  busySlots: { start: string; end: string }[],
  durationMinutes: number = 30,
  startHour: number = 9,
  endHour: number = 18
): TimeSlot[] {
  const slots: TimeSlot[] = [];
  let current = setMinutes(setHours(date, startHour), 0);
  const dayEnd = setMinutes(setHours(date, endHour), 0);

  while (isBefore(current, dayEnd)) {
    const slotEnd = addMinutes(current, durationMinutes);
    if (isAfter(slotEnd, dayEnd)) break;

    const isAvailable = !busySlots.some((busy) => {
      const busyStart = parseISO(busy.start);
      const busyEnd = parseISO(busy.end);
      return isBefore(current, busyEnd) && isAfter(slotEnd, busyStart);
    });

    slots.push({
      start: current.toISOString(),
      end: slotEnd.toISOString(),
      available: isAvailable,
    });

    current = slotEnd;
  }

  return slots;
}

export const EVENT_COLORS = [
  "#2563eb",
  "#dc2626",
  "#16a34a",
  "#ca8a04",
  "#9333ea",
  "#0891b2",
  "#e11d48",
  "#4f46e5",
];

export { startOfMonth, endOfMonth, isSameMonth, isSameDay, isToday, addMonths, subMonths, format, parseISO };
