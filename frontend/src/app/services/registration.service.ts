import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL } from '../api-config';
import { Registration } from '../models';

@Injectable({ providedIn: 'root' })
export class RegistrationService {
  private http = inject(HttpClient);
  private url = `${API_URL}/registrations`;

  getAll(): Observable<Registration[]> { return this.http.get<Registration[]>(this.url); }
  exportCsv(eventId?: number, status?: string, name?: string): Observable<Blob> {
    let params = new HttpParams();
    if (eventId) params = params.set('eventId', String(eventId));
    if (status) params = params.set('status', status);
    if (name) params = params.set('name', name);
    return this.http.get(this.url + '/export.csv', { params, responseType: 'blob' });
  }

  search(eventId?: number, status?: string, name?: string): Observable<Registration[]> {
    let params = new HttpParams();
    if (eventId) params = params.set('eventId', String(eventId));
    if (status) params = params.set('status', status);
    if (name) params = params.set('name', name);
    return this.http.get<Registration[]>(this.url, { params });
  }

  getByEvent(eventId: number): Observable<Registration[]> {
    return this.http.get<Registration[]>(this.url, { params: new HttpParams().set('eventId', String(eventId)) });
  }

  activeCount(eventId: number): Observable<{ activeCount: number }> {
    return this.http.get<{ activeCount: number }>(`${this.url}/event/${eventId}/active-count`);
  }

  get(id: number): Observable<Registration> { return this.http.get<Registration>(`${this.url}/${id}`); }

  create(r: Registration): Observable<Registration> { return this.http.post<Registration>(this.url, r); }

  update(id: number, r: Registration): Observable<Registration> { return this.http.put<Registration>(`${this.url}/${id}`, r); }

  cancel(id: number): Observable<Registration> {
    return this.http.patch<Registration>(`${this.url}/${id}/cancel`, {});
  }

  delete(id: number): Observable<void> { return this.http.delete<void>(`${this.url}/${id}`); }
}
