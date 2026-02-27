import { google } from "googleapis";

function getOAuth2Client() {
  return new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/callback`
  );
}

function getAuthenticatedClient() {
  const oauth2Client = getOAuth2Client();
  oauth2Client.setCredentials({
    refresh_token: process.env.GOOGLE_REFRESH_TOKEN,
  });
  return oauth2Client;
}

function getCalendar() {
  const auth = getAuthenticatedClient();
  return google.calendar({ version: "v3", auth });
}

export function getAuthUrl(): string {
  const oauth2Client = getOAuth2Client();
  return oauth2Client.generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    scope: [
      "https://www.googleapis.com/auth/calendar",
      "https://www.googleapis.com/auth/calendar.events",
    ],
  });
}

export async function getTokenFromCode(code: string) {
  const oauth2Client = getOAuth2Client();
  const { tokens } = await oauth2Client.getToken(code);
  return tokens;
}

export async function listEvents(timeMin: string, timeMax: string) {
  const calendar = getCalendar();
  const calendarId = process.env.GOOGLE_CALENDAR_ID || "primary";

  const response = await calendar.events.list({
    calendarId,
    timeMin,
    timeMax,
    singleEvents: true,
    orderBy: "startTime",
    maxResults: 250,
  });

  return (response.data.items || []).map((event) => ({
    id: event.id || "",
    title: event.summary || "(No title)",
    description: event.description || "",
    start: event.start?.dateTime || event.start?.date || "",
    end: event.end?.dateTime || event.end?.date || "",
    allDay: !event.start?.dateTime,
    location: event.location || "",
    attendees: event.attendees?.map((a) => a.email || "") || [],
    color: event.colorId || undefined,
  }));
}

export async function createEvent(event: {
  title: string;
  description?: string;
  start: string;
  end: string;
  location?: string;
  attendees?: string[];
}) {
  const calendar = getCalendar();
  const calendarId = process.env.GOOGLE_CALENDAR_ID || "primary";

  const response = await calendar.events.insert({
    calendarId,
    requestBody: {
      summary: event.title,
      description: event.description,
      location: event.location,
      start: {
        dateTime: event.start,
        timeZone: process.env.NEXT_PUBLIC_TIMEZONE || "Asia/Seoul",
      },
      end: {
        dateTime: event.end,
        timeZone: process.env.NEXT_PUBLIC_TIMEZONE || "Asia/Seoul",
      },
      attendees: event.attendees?.map((email) => ({ email })),
      reminders: {
        useDefault: false,
        overrides: [
          { method: "email", minutes: 30 },
          { method: "popup", minutes: 10 },
        ],
      },
    },
    sendUpdates: "all",
  });

  return response.data;
}

export async function updateEvent(
  eventId: string,
  event: {
    title?: string;
    description?: string;
    start?: string;
    end?: string;
    location?: string;
  }
) {
  const calendar = getCalendar();
  const calendarId = process.env.GOOGLE_CALENDAR_ID || "primary";

  const requestBody: Record<string, unknown> = {};
  if (event.title) requestBody.summary = event.title;
  if (event.description !== undefined)
    requestBody.description = event.description;
  if (event.location !== undefined) requestBody.location = event.location;
  if (event.start)
    requestBody.start = {
      dateTime: event.start,
      timeZone: process.env.NEXT_PUBLIC_TIMEZONE || "Asia/Seoul",
    };
  if (event.end)
    requestBody.end = {
      dateTime: event.end,
      timeZone: process.env.NEXT_PUBLIC_TIMEZONE || "Asia/Seoul",
    };

  const response = await calendar.events.patch({
    calendarId,
    eventId,
    requestBody,
  });

  return response.data;
}

export async function deleteEvent(eventId: string) {
  const calendar = getCalendar();
  const calendarId = process.env.GOOGLE_CALENDAR_ID || "primary";

  await calendar.events.delete({
    calendarId,
    eventId,
  });
}

export async function getFreeBusy(timeMin: string, timeMax: string) {
  const calendar = getCalendar();
  const calendarId = process.env.GOOGLE_CALENDAR_ID || "primary";

  const response = await calendar.freebusy.query({
    requestBody: {
      timeMin,
      timeMax,
      timeZone: process.env.NEXT_PUBLIC_TIMEZONE || "Asia/Seoul",
      items: [{ id: calendarId }],
    },
  });

  const busy =
    response.data.calendars?.[calendarId]?.busy || [];
  return busy.map((slot) => ({
    start: slot.start || "",
    end: slot.end || "",
  }));
}
