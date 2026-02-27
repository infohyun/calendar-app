"use client";

import { useState, useEffect, useMemo } from "react";
import {
  Calendar as CalendarIcon,
  Clock,
  User,
  Mail,
  MessageSquare,
  FileText,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import {
  format,
  addMonths,
  subMonths,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  isToday,
  isBefore,
  startOfDay,
} from "date-fns";
import { ko } from "date-fns/locale";
import type { TimeSlot } from "@/lib/types";

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

export default function BookingPage() {
  const ownerName = process.env.NEXT_PUBLIC_OWNER_NAME || "Calendar Owner";
  const meetingDuration = parseInt(
    process.env.NEXT_PUBLIC_MEETING_DURATION || "30",
    10
  );

  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [booked, setBooked] = useState(false);
  const [bookingMessage, setBookingMessage] = useState("");
  const [error, setError] = useState("");

  const calendarDays = useMemo(() => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);
    const calStart = startOfWeek(monthStart, { weekStartsOn: 0 });
    const calEnd = endOfWeek(monthEnd, { weekStartsOn: 0 });
    return eachDayOfInterval({ start: calStart, end: calEnd });
  }, [currentMonth]);

  useEffect(() => {
    if (!selectedDate) return;
    setLoadingSlots(true);
    setSlots([]);
    setSelectedSlot(null);
    setError("");

    fetch(`/api/availability?date=${format(selectedDate, "yyyy-MM-dd")}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.error) {
          setError(data.error);
        } else {
          setSlots(data.slots || []);
        }
      })
      .catch(() => setError("시간대를 불러오는 중 오류가 발생했습니다."))
      .finally(() => setLoadingSlots(false));
  }, [selectedDate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSlot || !name || !email || !topic) return;

    setSubmitting(true);
    setError("");

    try {
      const res = await fetch("/api/book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date: format(selectedDate!, "yyyy-MM-dd"),
          startTime: selectedSlot.start,
          endTime: selectedSlot.end,
          name,
          email,
          topic,
          notes,
        }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setBooked(true);
        setBookingMessage(data.message);
      } else {
        setError(data.error || "예약에 실패했습니다.");
      }
    } catch {
      setError("네트워크 오류가 발생했습니다.");
    } finally {
      setSubmitting(false);
    }
  };

  if (booked) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md w-full text-center">
          <CheckCircle2 size={64} className="text-green-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-800 mb-2">
            예약이 완료되었습니다!
          </h1>
          <p className="text-gray-600 mb-6">{bookingMessage}</p>
          <div className="bg-gray-50 rounded-xl p-4 text-left space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">날짜</span>
              <span className="font-medium">
                {selectedDate &&
                  format(selectedDate, "yyyy년 M월 d일 (EEEE)", { locale: ko })}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">시간</span>
              <span className="font-medium">
                {selectedSlot &&
                  `${format(new Date(selectedSlot.start), "HH:mm")} - ${format(
                    new Date(selectedSlot.end),
                    "HH:mm"
                  )}`}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">주제</span>
              <span className="font-medium">{topic}</span>
            </div>
          </div>
          <button
            onClick={() => {
              setBooked(false);
              setSelectedDate(null);
              setSelectedSlot(null);
              setName("");
              setEmail("");
              setTopic("");
              setNotes("");
            }}
            className="mt-6 px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            새 예약하기
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
      <div className="max-w-4xl mx-auto px-4 py-8 sm:py-12">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 bg-white rounded-full px-4 py-2 shadow-sm mb-4">
            <CalendarIcon size={20} className="text-blue-600" />
            <span className="text-sm font-medium text-gray-600">
              미팅 예약
            </span>
          </div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            {ownerName}과의 미팅 예약
          </h1>
          <p className="text-gray-500">
            원하시는 날짜와 시간을 선택하여 {meetingDuration}분 미팅을
            예약하세요.
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          <div className="grid md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-gray-100">
            {/* Left: Calendar + Time Slots */}
            <div className="p-6">
              <h2 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <CalendarIcon size={18} className="text-blue-600" />
                날짜 선택
              </h2>

              {/* Mini Calendar */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-3">
                  <button
                    onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
                    className="p-1 hover:bg-gray-100 rounded-full"
                  >
                    <ChevronLeft size={18} className="text-gray-600" />
                  </button>
                  <span className="font-medium text-gray-700">
                    {format(currentMonth, "yyyy년 M월", { locale: ko })}
                  </span>
                  <button
                    onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
                    className="p-1 hover:bg-gray-100 rounded-full"
                  >
                    <ChevronRight size={18} className="text-gray-600" />
                  </button>
                </div>

                <div className="grid grid-cols-7 gap-1 mb-1">
                  {WEEKDAYS.map((day, i) => (
                    <div
                      key={day}
                      className={`text-center text-xs font-medium py-1 ${
                        i === 0
                          ? "text-red-400"
                          : i === 6
                          ? "text-blue-400"
                          : "text-gray-400"
                      }`}
                    >
                      {day}
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-7 gap-1">
                  {calendarDays.map((day, idx) => {
                    const inMonth = isSameMonth(day, currentMonth);
                    const today = isToday(day);
                    const selected =
                      selectedDate && isSameDay(day, selectedDate);
                    const isPast = isBefore(day, startOfDay(new Date()));
                    const isWeekend =
                      day.getDay() === 0 || day.getDay() === 6;
                    const disabled = isPast || !inMonth;

                    return (
                      <button
                        key={idx}
                        onClick={() => !disabled && setSelectedDate(day)}
                        disabled={disabled}
                        className={`
                          aspect-square flex items-center justify-center text-sm rounded-lg
                          transition-all
                          ${disabled ? "text-gray-200 cursor-not-allowed" : "hover:bg-blue-50 cursor-pointer"}
                          ${selected ? "bg-blue-600 text-white hover:bg-blue-700 font-bold" : ""}
                          ${today && !selected ? "bg-blue-50 text-blue-600 font-bold" : ""}
                          ${!selected && !today && !disabled && !isWeekend ? "text-gray-700" : ""}
                        `}
                      >
                        {format(day, "d")}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Time Slots */}
              {selectedDate && (
                <div>
                  <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                    <Clock size={16} className="text-blue-600" />
                    {format(selectedDate, "M월 d일", { locale: ko })} 가능
                    시간대
                  </h3>

                  {loadingSlots ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader2
                        size={24}
                        className="animate-spin text-blue-600"
                      />
                      <span className="ml-2 text-gray-500 text-sm">
                        시간대 확인 중...
                      </span>
                    </div>
                  ) : error ? (
                    <div className="text-center py-6 text-red-500 text-sm">
                      {error}
                    </div>
                  ) : slots.filter((s) => s.available).length === 0 ? (
                    <div className="text-center py-6 text-gray-400 text-sm">
                      이 날짜에 가능한 시간대가 없습니다.
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 gap-2 max-h-[240px] overflow-y-auto scrollbar-thin">
                      {slots
                        .filter((slot) => slot.available)
                        .map((slot, idx) => {
                          const isSelected =
                            selectedSlot?.start === slot.start;
                          return (
                            <button
                              key={idx}
                              onClick={() => setSelectedSlot(slot)}
                              className={`
                                py-2 px-2 text-sm rounded-lg border transition-all font-medium
                                ${
                                  isSelected
                                    ? "bg-blue-600 text-white border-blue-600"
                                    : "border-gray-200 text-gray-700 hover:border-blue-300 hover:bg-blue-50"
                                }
                              `}
                            >
                              {format(new Date(slot.start), "HH:mm")}
                            </button>
                          );
                        })}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Right: Booking Form */}
            <div className="p-6">
              <h2 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <FileText size={18} className="text-blue-600" />
                예약 정보 입력
              </h2>

              {!selectedSlot ? (
                <div className="flex flex-col items-center justify-center py-16 text-gray-400">
                  <CalendarIcon size={40} className="mb-3 opacity-40" />
                  <p className="text-sm">날짜와 시간을 먼저 선택해주세요</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  {/* Selected time summary */}
                  <div className="bg-blue-50 rounded-xl p-3 text-sm">
                    <div className="font-medium text-blue-800">
                      {format(selectedDate!, "yyyy년 M월 d일 (EEEE)", {
                        locale: ko,
                      })}
                    </div>
                    <div className="text-blue-600">
                      {format(new Date(selectedSlot.start), "HH:mm")} -{" "}
                      {format(new Date(selectedSlot.end), "HH:mm")} (
                      {meetingDuration}분)
                    </div>
                  </div>

                  <div>
                    <label className="flex items-center gap-1.5 text-sm font-medium text-gray-700 mb-1.5">
                      <User size={14} />
                      이름 <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      placeholder="홍길동"
                      className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    />
                  </div>

                  <div>
                    <label className="flex items-center gap-1.5 text-sm font-medium text-gray-700 mb-1.5">
                      <Mail size={14} />
                      이메일 <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      placeholder="email@example.com"
                      className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    />
                  </div>

                  <div>
                    <label className="flex items-center gap-1.5 text-sm font-medium text-gray-700 mb-1.5">
                      <MessageSquare size={14} />
                      미팅 주제 <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      required
                      placeholder="예: 프로젝트 상담, 서비스 문의"
                      className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                    />
                  </div>

                  <div>
                    <label className="flex items-center gap-1.5 text-sm font-medium text-gray-700 mb-1.5">
                      <FileText size={14} />
                      추가 메모
                    </label>
                    <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="미팅 관련 추가 정보 (선택)"
                      rows={3}
                      className="w-full px-3 py-2.5 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none"
                    />
                  </div>

                  {error && (
                    <div className="text-red-500 text-sm bg-red-50 p-3 rounded-lg">
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting || !name || !email || !topic}
                    className="w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-semibold flex items-center justify-center gap-2"
                  >
                    {submitting ? (
                      <>
                        <Loader2 size={18} className="animate-spin" />
                        예약 중...
                      </>
                    ) : (
                      "미팅 예약하기"
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

        <div className="text-center mt-6 text-sm text-gray-400">
          Powered by Calendar App
        </div>
      </div>
    </div>
  );
}
