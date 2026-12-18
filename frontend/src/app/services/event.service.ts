import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL } from '../api-config';
import { Event } from '../models';

@Injectable({ providedIn: 'root' })
export class EventService {
  private http = inject(HttpClient);
  private url = `${API_URL}/events`;

  getAll(): Observable<Event[]> { return this.http.get<Event[]>(this.url); }

  search(status?: string, type?: string): Observable<Event[]> {
    let params = new HttpParams();
    if (status) params = params.set('status', status);
    if (type) params = params.set('type', type);
    return this.http.get<Event[]>(this.url, { params });
  }

  get(id: number): Observable<Event> { return this.http.get<Event>(`${this.url}/${id}`); }

  create(e: Event): Observable<Event> { return this.http.post<Event>(this.url, e); }

  update(id: number, e: Event): Observable<Event> { return this.http.put<Event>(`${this.url}/${id}`, e); }

  delete(id: number): Observable<void> { return this.http.delete<void>(`${this.url}/${id}`); }
}
