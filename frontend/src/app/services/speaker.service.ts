import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL } from '../api-config';
import { Speaker } from '../models';

@Injectable({ providedIn: 'root' })
export class SpeakerService {
  private http = inject(HttpClient);
  private url = `${API_URL}/speakers`;

  getAll(): Observable<Speaker[]> { return this.http.get<Speaker[]>(this.url); }

  search(name?: string): Observable<Speaker[]> {
    let params = new HttpParams();
    if (name) params = params.set('name', name);
    return this.http.get<Speaker[]>(this.url, { params });
  }

  get(id: number): Observable<Speaker> { return this.http.get<Speaker>(`${this.url}/${id}`); }

  create(s: Speaker): Observable<Speaker> { return this.http.post<Speaker>(this.url, s); }

  update(id: number, s: Speaker): Observable<Speaker> { return this.http.put<Speaker>(`${this.url}/${id}`, s); }

  delete(id: number): Observable<void> { return this.http.delete<void>(`${this.url}/${id}`); }
}
