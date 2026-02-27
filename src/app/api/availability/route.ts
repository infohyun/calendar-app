import { NextRequest, NextResponse } from "next/server";
import { getFreeBusy } from "@/lib/google-calendar";
import { generateTimeSlots } from "@/lib/utils";
import { startOfDay, endOfDay, parseISO } from "date-fns";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const dateStr = searchParams.get("date");

    if (!dateStr) {
      return NextResponse.json(
        { error: "date parameter is required (YYYY-MM-DD)" },
        { status: 400 }
      );
    }

    const date = parseISO(dateStr);
    const timeMin = startOfDay(date).toISOString();
    const timeMax = endOfDay(date).toISOString();

    const busySlots = await getFreeBusy(timeMin, timeMax);

    const duration = parseInt(
      process.env.NEXT_PUBLIC_MEETING_DURATION || "30",
      10
    );
    const startHour = parseInt(
      process.env.NEXT_PUBLIC_BUSINESS_HOURS_START || "9",
      10
    );
    const endHour = parseInt(
      process.env.NEXT_PUBLIC_BUSINESS_HOURS_END || "18",
      10
    );

    const slots = generateTimeSlots(date, busySlots, duration, startHour, endHour);

    return NextResponse.json({ slots, busySlots });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to check availability";
    console.error("Error checking availability:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
