import { NextRequest, NextResponse } from "next/server";
import { listEvents, createEvent, updateEvent, deleteEvent } from "@/lib/google-calendar";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const timeMin = searchParams.get("timeMin");
    const timeMax = searchParams.get("timeMax");

    if (!timeMin || !timeMax) {
      return NextResponse.json(
        { error: "timeMin and timeMax are required" },
        { status: 400 }
      );
    }

    const events = await listEvents(timeMin, timeMax);
    return NextResponse.json({ events });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to fetch events";
    console.error("Error fetching events:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { title, description, start, end, location, attendees } = body;

    if (!title || !start || !end) {
      return NextResponse.json(
        { error: "title, start, and end are required" },
        { status: 400 }
      );
    }

    const event = await createEvent({
      title,
      description,
      start,
      end,
      location,
      attendees,
    });

    return NextResponse.json({ event });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to create event";
    console.error("Error creating event:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, title, description, start, end, location } = body;

    if (!id) {
      return NextResponse.json(
        { error: "Event id is required" },
        { status: 400 }
      );
    }

    const event = await updateEvent(id, {
      title,
      description,
      start,
      end,
      location,
    });

    return NextResponse.json({ event });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to update event";
    console.error("Error updating event:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { error: "Event id is required" },
        { status: 400 }
      );
    }

    await deleteEvent(id);
    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to delete event";
    console.error("Error deleting event:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
