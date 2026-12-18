import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { API_URL } from '../api-config';
import { Venue, ApiError } from '../models';
import { throwError } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class VenueService {
  private http = inject(HttpClient);
  private url = `${API_URL}/venues`;

  getAll(): Observable<Venue[]> { return this.http.get<Venue[]>(this.url); }

  search(city?: string, code?: string): Observable<Venue[]> {
    let params = new HttpParams();
    if (city) params = params.set('city', city);
    if (code) params = params.set('code', code);
    return this.http.get<Venue[]>(this.url, { params });
  }

  get(id: number): Observable<Venue> { return this.http.get<Venue>(`${this.url}/${id}`); }

  create(v: Venue): Observable<Venue> { return this.http.post<Venue>(this.url, v); }

  update(id: number, v: Venue): Observable<Venue> { return this.http.put<Venue>(`${this.url}/${id}`, v); }

  delete(id: number): Observable<void> { return this.http.delete<void>(`${this.url}/${id}`); }
}
