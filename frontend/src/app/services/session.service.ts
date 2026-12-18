import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL } from '../api-config';
import { Session } from '../models';

@Injectable({ providedIn: 'root' })
export class SessionService {
  private http = inject(HttpClient);
  private url = `${API_URL}/sessions`;

  getAll(): Observable<Session[]> { return this.http.get<Session[]>(this.url); }

  getByEvent(eventId: number): Observable<Session[]> {
    return this.http.get<Session[]>(this.url, { params: new HttpParams().set('eventId', String(eventId)) });
  }

  getByVenue(venueId: number): Observable<Session[]> {
    return this.http.get<Session[]>(this.url, { params: new HttpParams().set('venueId', String(venueId)) });
  }

  getBySpeaker(speakerId: number): Observable<Session[]> {
    return this.http.get<Session[]>(this.url, { params: new HttpParams().set('speakerId', String(speakerId)) });
  }

  get(id: number): Observable<Session> { return this.http.get<Session>(`${this.url}/${id}`); }

  create(s: Session): Observable<Session> { return this.http.post<Session>(this.url, s); }

  update(id: number, s: Session): Observable<Session> { return this.http.put<Session>(`${this.url}/${id}`, s); }

  delete(id: number): Observable<void> { return this.http.delete<void>(`${this.url}/${id}`); }
}
