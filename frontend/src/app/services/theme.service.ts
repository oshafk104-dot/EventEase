import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  readonly theme = signal<'dark' | 'light'>('dark');
  constructor() {
    let saved: string | null = null;
    try { saved = localStorage.getItem('event-ops-theme'); } catch {}
    this.apply(saved === 'light' ? 'light' : 'dark');
  }
  toggle() { this.apply(this.theme() === 'dark' ? 'light' : 'dark'); }
  private apply(theme: 'dark' | 'light') {
    this.theme.set(theme);
    document.documentElement.dataset['theme'] = theme;
    try { localStorage.setItem('event-ops-theme', theme); } catch {}
  }
}
