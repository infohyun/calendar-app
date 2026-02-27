import { NextRequest, NextResponse } from "next/server";
import { createEvent } from "@/lib/google-calendar";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { date, startTime, endTime, name, email, topic, notes } = body;

    if (!date || !startTime || !endTime || !name || !email || !topic) {
      return NextResponse.json(
        { error: "All fields are required: date, startTime, endTime, name, email, topic" },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: "Invalid email address" },
        { status: 400 }
      );
    }

    const ownerName = process.env.NEXT_PUBLIC_OWNER_NAME || "Calendar Owner";
    const title = `[미팅] ${name} - ${topic}`;
    const description = [
      `예약자: ${name}`,
      `이메일: ${email}`,
      `주제: ${topic}`,
      notes ? `메모: ${notes}` : "",
      "",
      "---",
      "이 미팅은 온라인 예약 시스템을 통해 예약되었습니다.",
    ]
      .filter(Boolean)
      .join("\n");

    const event = await createEvent({
      title,
      description,
      start: startTime,
      end: endTime,
      attendees: [email],
    });

    return NextResponse.json({
      success: true,
      eventId: event.id,
      message: `${name}님의 미팅이 성공적으로 예약되었습니다. 확인 이메일이 발송됩니다.`,
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to create booking";
    console.error("Error creating booking:", message);
    return NextResponse.json(
      { error: "예약 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요." },
      { status: 500 }
    );
  }
}
