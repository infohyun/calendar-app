"use client";

import { useState, useEffect, useCallback } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Link2,
  RefreshCw,
  Calendar as CalendarIcon,
} from "lucide-react";
import {
  format,
  addMonths,
  subMonths,
  startOfMonth,
  endOfMonth,
  getEventsForDay,
} from "@/lib/utils";
import { ko } from "date-fns/locale";
import type { CalendarEvent } from "@/lib/types";
import Calendar from "@/components/Calendar";
import EventModal from "@/components/EventModal";
import DayDetail from "@/components/DayDetail";

export default function HomePage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(false);
  const [showEventModal, setShowEventModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null);
  const [synced, setSynced] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const monthStart = startOfMonth(currentDate);
      const monthEnd = endOfMonth(currentDate);
      const timeMin = new Date(
        monthStart.getFullYear(),
        monthStart.getMonth(),
        monthStart.getDate() - 7
      ).toISOString();
      const timeMax = new Date(
        monthEnd.getFullYear(),
        monthEnd.getMonth(),
        monthEnd.getDate() + 7
      ).toISOString();

      const res = await fetch(
        `/api/events?timeMin=${encodeURIComponent(timeMin)}&timeMax=${encodeURIComponent(timeMax)}`
      );
      const data = await res.json();

      if (res.ok) {
        setEvents(data.events || []);
        setSynced(true);
      } else {
        setError(data.error || "Failed to fetch events");
        setSynced(false);
      }
    } catch {
      setError("네트워크 오류. Google Calendar 연동을 확인하세요.");
      setSynced(false);
    } finally {
      setLoading(false);
    }
  }, [currentDate]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const handleSaveEvent = async (eventData: Partial<CalendarEvent>) => {
    try {
      const isEditing = !!eventData.id;
      const res = await fetch("/api/events", {
        method: isEditing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(eventData),
      });

      if (res.ok) {
        setShowEventModal(false);
        setEditingEvent(null);
        fetchEvents();
      } else {
        const data = await res.json();
        alert(data.error || "일정 저장 실패");
      }
    } catch {
      alert("네트워크 오류가 발생했습니다.");
    }
  };

  const handleDeleteEvent = async (eventId: string) => {
    if (!confirm("이 일정을 삭제하시겠습니까?")) return;
    try {
      const res = await fetch(`/api/events?id=${eventId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setShowEventModal(false);
        setEditingEvent(null);
        fetchEvents();
      }
    } catch {
      alert("삭제 중 오류가 발생했습니다.");
    }
  };

  const handleSelectDate = (date: Date) => {
    setSelectedDate(date);
  };

  const handleSelectEvent = (event: CalendarEvent) => {
    setEditingEvent(event);
    setShowEventModal(true);
  };

  const handleAddEvent = () => {
    setEditingEvent(null);
    setShowEventModal(true);
  };

  const handlePrevMonth = () => setCurrentDate(subMonths(currentDate, 1));
  const handleNextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const handleToday = () => {
    setCurrentDate(new Date());
    setSelectedDate(new Date());
  };

  const selectedDateEvents = selectedDate
    ? getEventsForDay(events, selectedDate)
    : [];

  const bookingUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/book`
      : "/book";

  const copyBookingLink = () => {
    navigator.clipboard.writeText(bookingUrl);
    alert("예약 링크가 복사되었습니다!");
  };

  return (
    <div className="h-screen flex flex-col bg-white">
      {/* Header */}
      <header className="flex-shrink-0 border-b border-gray-200 bg-white px-6 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <CalendarIcon size={24} className="text-blue-600" />
              <h1 className="text-xl font-bold text-gray-800">Calendar</h1>
            </div>
            <div className="h-6 w-px bg-gray-200" />
            <div className="flex items-center gap-1">
              <button
                onClick={handlePrevMonth}
                className="p-1.5 hover:bg-gray-100 rounded-full transition-colors"
              >
                <ChevronLeft size={20} className="text-gray-600" />
              </button>
              <h2 className="text-lg font-semibold text-gray-800 min-w-[160px] text-center">
                {format(currentDate, "yyyy년 M월", { locale: ko })}
              </h2>
              <button
                onClick={handleNextMonth}
                className="p-1.5 hover:bg-gray-100 rounded-full transition-colors"
              >
                <ChevronRight size={20} className="text-gray-600" />
              </button>
            </div>
            <button
              onClick={handleToday}
              className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-600 font-medium transition-colors"
            >
              오늘
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={fetchEvents}
              disabled={loading}
              className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              title="새로고침"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
            </button>
            <div
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-full font-medium ${
                synced
                  ? "bg-green-50 text-green-700"
                  : "bg-yellow-50 text-yellow-700"
              }`}
            >
              <div
                className={`w-2 h-2 rounded-full ${
                  synced ? "bg-green-500" : "bg-yellow-500"
                }`}
              />
              {synced ? "Google Calendar 연동됨" : "연동 대기"}
            </div>
            <button
              onClick={copyBookingLink}
              className="flex items-center gap-1.5 px-3 py-1.5 text-sm bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-lg transition-colors font-medium"
              title="예약 링크 복사"
            >
              <Link2 size={16} />
              예약 링크
            </button>
            <button
              onClick={handleAddEvent}
              className="flex items-center gap-1.5 px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium shadow-sm"
            >
              <Plus size={18} />
              새 일정
            </button>
          </div>
        </div>
      </header>

      {/* Error Banner */}
      {error && (
        <div className="bg-yellow-50 border-b border-yellow-200 px-6 py-2 text-sm text-yellow-800 flex items-center justify-between">
          <span>{error}</span>
          <a
            href="/api/auth/setup"
            className="text-blue-600 hover:underline font-medium"
          >
            Google Calendar 설정하기
          </a>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        <div className="flex-1 overflow-hidden">
          <Calendar
            currentDate={currentDate}
            selectedDate={selectedDate}
            events={events}
            onSelectDate={handleSelectDate}
            onSelectEvent={handleSelectEvent}
          />
        </div>

        {selectedDate && (
          <DayDetail
            date={selectedDate}
            events={selectedDateEvents}
            onClose={() => setSelectedDate(null)}
            onAddEvent={handleAddEvent}
            onSelectEvent={handleSelectEvent}
          />
        )}
      </div>

      {/* Event Modal */}
      <EventModal
        isOpen={showEventModal}
        event={editingEvent}
        selectedDate={selectedDate}
        onClose={() => {
          setShowEventModal(false);
          setEditingEvent(null);
        }}
        onSave={handleSaveEvent}
        onDelete={handleDeleteEvent}
      />
    </div>
  );
}
