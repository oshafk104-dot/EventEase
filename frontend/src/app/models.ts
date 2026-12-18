// Shared TypeScript interfaces matching the Spring Boot REST API payloads.

export interface Venue {
  venueId?: number;
  venueCode: string;
  venueName: string;
  address?: string;
  city?: string;
  capacity: number;
  facilities?: string;
}

export type EventStatus = 'DRAFT' | 'PUBLISHED' | 'ONGOING' | 'COMPLETED' | 'CANCELLED';

export interface Event {
  eventId?: number;
  eventCode: string;
  eventName: string;
  eventType?: string;
  startDate: string; // ISO yyyy-MM-dd
  endDate: string;
  description?: string;
  eventStatus: EventStatus;
  eventCapacity: number;
}

export interface Speaker {
  speakerId?: number;
  speakerName: string;
  organisation?: string;
  email?: string;
  phone?: string;
  expertise?: string;
}

export interface Session {
  sessionId?: number;
  event?: Event;
  venue?: Venue;
  speaker?: Speaker;
  eventId?: number;
  venueId?: number;
  speakerId?: number;
  sessionTitle: string;
  startDateTime: string; // ISO yyyy-MM-ddTHH:mm:ss
  endDateTime: string;
  sessionCapacity: number;
}

export type RegistrationStatus = 'ACTIVE' | 'CANCELLED' | 'WAITLIST';

export interface Registration {
  registrationId?: number;
  event?: Event;
  eventId?: number;
  attendeeName: string;
  attendeeEmail?: string;
  phone?: string;
  registrationDate?: string;
  registrationStatus: RegistrationStatus;
  sessionSelection?: string;
}

export interface DashboardSummary {
  venueCount: number;
  eventCount: number;
  speakerCount: number;
  sessionCount: number;
  registrationCount: number;
  activeRegistrationCount: number;
  cancelledRegistrationCount: number;
  upcomingEvents: UpcomingEvent[];
  eventsByStatus: { [key: string]: number };
}

export interface UpcomingEvent {
  eventId: number;
  eventCode: string;
  eventName: string;
  eventType?: string;
  startDate: string;
  endDate: string;
  eventStatus: EventStatus;
  registrationCount: number;
  activeCount: number;
  eventCapacity: number;
}

export interface ApiError {
  timestamp?: string;
  status: number;
  error: string;
  message: string;
  fieldErrors?: { field: string; message: string }[];
}
