"use client";

import { useState, useEffect } from "react";
import { X, Trash2, MapPin, Users, Clock } from "lucide-react";
import { format } from "date-fns";
import type { CalendarEvent } from "@/lib/types";
import { EVENT_COLORS } from "@/lib/utils";

interface EventModalProps {
  isOpen: boolean;
  event?: CalendarEvent | null;
  selectedDate?: Date | null;
  onClose: () => void;
  onSave: (event: Partial<CalendarEvent>) => void;
  onDelete?: (eventId: string) => void;
}

export default function EventModal({
  isOpen,
  event,
  selectedDate,
  onClose,
  onSave,
  onDelete,
}: EventModalProps) {
  const isEditing = !!event?.id;
  const defaultDate = selectedDate
    ? format(selectedDate, "yyyy-MM-dd")
    : format(new Date(), "yyyy-MM-dd");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState(defaultDate);
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("10:00");
  const [location, setLocation] = useState("");
  const [attendees, setAttendees] = useState("");
  const [color, setColor] = useState(EVENT_COLORS[0]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (event) {
      setTitle(event.title || "");
      setDescription(event.description || "");
      setLocation(event.location || "");
      setAttendees(event.attendees?.join(", ") || "");
      setColor(event.color || EVENT_COLORS[0]);
      if (event.start) {
        const start = new Date(event.start);
        setDate(format(start, "yyyy-MM-dd"));
        setStartTime(format(start, "HH:mm"));
      }
      if (event.end) {
        const end = new Date(event.end);
        setEndTime(format(end, "HH:mm"));
      }
    } else {
      setTitle("");
      setDescription("");
      setLocation("");
      setAttendees("");
      setColor(EVENT_COLORS[0]);
      setDate(defaultDate);
      setStartTime("09:00");
      setEndTime("10:00");
    }
  }, [event, defaultDate]);

  if (!isOpen) return null;

  const handleSave = async () => {
    if (!title.trim()) return;
    setSaving(true);

    const startDateTime = `${date}T${startTime}:00`;
    const endDateTime = `${date}T${endTime}:00`;
    const tz = process.env.NEXT_PUBLIC_TIMEZONE || "Asia/Seoul";

    const eventData: Partial<CalendarEvent> = {
      ...(isEditing ? { id: event!.id } : {}),
      title: title.trim(),
      description: description.trim(),
      start: new Date(startDateTime).toISOString(),
      end: new Date(endDateTime).toISOString(),
      location: location.trim(),
      color,
      attendees: attendees
        .split(",")
        .map((e) => e.trim())
        .filter(Boolean),
    };

    await onSave(eventData);
    setSaving(false);
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-800">
            {isEditing ? "일정 수정" : "새 일정"}
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X size={20} className="text-gray-500" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div>
            <input
              type="text"
              placeholder="일정 제목"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full text-lg font-medium border-0 border-b-2 border-gray-200 focus:border-blue-500 focus:ring-0 pb-2 outline-none"
              autoFocus
            />
          </div>

          <div className="flex gap-3">
            <div className="flex-1">
              <label className="block text-xs text-gray-500 mb-1">날짜</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              />
            </div>
          </div>

          <div className="flex gap-3 items-center">
            <Clock size={16} className="text-gray-400 flex-shrink-0" />
            <div className="flex-1">
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              />
            </div>
            <span className="text-gray-400">~</span>
            <div className="flex-1">
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              />
            </div>
          </div>

          <div className="flex gap-3 items-start">
            <MapPin size={16} className="text-gray-400 mt-2.5 flex-shrink-0" />
            <input
              type="text"
              placeholder="장소 (선택)"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            />
          </div>

          <div className="flex gap-3 items-start">
            <Users size={16} className="text-gray-400 mt-2.5 flex-shrink-0" />
            <input
              type="text"
              placeholder="참석자 이메일 (쉼표로 구분)"
              value={attendees}
              onChange={(e) => setAttendees(e.target.value)}
              className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            />
          </div>

          <div>
            <textarea
              placeholder="메모 (선택)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none"
            />
          </div>

          <div>
            <label className="block text-xs text-gray-500 mb-2">색상</label>
            <div className="flex gap-2">
              {EVENT_COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  className={`w-7 h-7 rounded-full transition-transform ${
                    color === c ? "ring-2 ring-offset-2 ring-gray-400 scale-110" : ""
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between p-5 border-t border-gray-100 bg-gray-50/50 rounded-b-2xl">
          {isEditing && onDelete ? (
            <button
              onClick={() => onDelete(event!.id)}
              className="flex items-center gap-1.5 px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg text-sm transition-colors"
            >
              <Trash2 size={16} />
              삭제
            </button>
          ) : (
            <div />
          )}
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            >
              취소
            </button>
            <button
              onClick={handleSave}
              disabled={!title.trim() || saving}
              className="px-6 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
            >
              {saving ? "저장 중..." : isEditing ? "수정" : "저장"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
