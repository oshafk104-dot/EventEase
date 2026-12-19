import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API_URL } from '../api-config';
import { Event, Registration } from '../models';

export interface AttendeeEvent { event: Event; seatsRemaining: number; }
export interface PublicSession { title: string; start: string; end: string; venue: string; speaker: string; }
export interface AttendeeProfile { username: string; name: string; email: string; }
export interface FeedEvent { eventId: number; code: string; name: string; startDate: string; endDate: string; }

@Injectable({ providedIn: 'root' })
export class AttendeeService {
  private http = inject(HttpClient);
  private base = API_URL + '/attendee';
  events() { return this.http.get<AttendeeEvent[]>(this.base + '/events'); }
  feed(name: 'today' | 'upcoming') { return this.http.get<FeedEvent[]>(API_URL + '/event-feed/' + name); }
  profile() { return this.http.get<AttendeeProfile>(this.base + '/profile'); }
  sessions(id: number) { return this.http.get<PublicSession[]>(this.base + '/events/' + id + '/sessions'); }
  registrations() { return this.http.get<Registration[]>(this.base + '/registrations'); }
  register(eventId: number, sessionSelection: string) {
    return this.http.post<Registration>(this.base + '/registrations', { eventId, sessionSelection });
  }
  cancel(id: number) { return this.http.patch<Registration>(this.base + '/registrations/' + id + '/cancel', {}); }
}
