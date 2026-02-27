export interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  start: string;
  end: string;
  allDay?: boolean;
  color?: string;
  location?: string;
  attendees?: string[];
  isBooking?: boolean;
}

export interface TimeSlot {
  start: string;
  end: string;
  available: boolean;
}

export interface BookingRequest {
  date: string;
  startTime: string;
  endTime: string;
  name: string;
  email: string;
  topic: string;
  notes?: string;
}

export interface BookingResponse {
  success: boolean;
  eventId?: string;
  message: string;
}

export interface DayEvents {
  date: string;
  events: CalendarEvent[];
}
