import { Component, Input } from '@angular/core';

const paths: Record<string, string> = {
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z M12 2v3 M12 19v3 M2 12h3 M19 12h3 M5 5l2 2 M17 17l2 2 M19 5l-2 2 M7 17l-2 2',
  moon: 'M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11z',
  logout: 'M10 4H4v16h6 M9 12h12 M16 7l5 5-5 5',
  dashboard: 'M3 3h8v8H3z M13 3h8v5h-8z M13 10h8v11h-8z M3 13h8v8H3z',
  venues: 'M3 21h18 M5 21V7l7-4 7 4v14 M9 10h2 M14 10h2 M9 14h2 M14 14h2 M10 21v-4h4v4',
  events: 'M4 6h16v15H4z M4 10h16 M8 3v6 M16 3v6 M8 14h3 M13 14h3 M8 17h3',
  speakers: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4 21v-2a6 6 0 0 1 6-5h4a6 6 0 0 1 6 5v2',
  sessions: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z M12 6v6l4 2',
  registrations: 'M8 4h8l1 3h3v14H4V7h3z M9 4v3h6V4 M8 12h8 M8 16h5',
  arrow: 'M4 12h15 M14 7l5 5-5 5',
  chevron: 'M9 6l6 6-6 6',
  menu: 'M3 6h18 M3 12h18 M3 18h18',
  search: 'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13z M15.5 15.5L21 21',
  layers: 'M12 3l9 5-9 5-9-5 9-5z M3 12l9 5 9-5 M3 16l9 5 9-5',
  activity: 'M3 12h4l3-8 4 16 3-8h4',
  check: 'M5 12l4 4L19 6',
  close: 'M6 6l12 12 M18 6L6 18'
};

@Component({
  selector: 'app-icon',
  standalone: true,
  template: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path [attr.d]="path"></path></svg>`,
  styles: [`:host { display: inline-flex; width: 1.2em; height: 1.2em; flex: 0 0 auto; } svg { width: 100%; height: 100%; }`]
})
export class IconComponent {
  @Input() name = '';
  get path(): string { return paths[this.name] || ''; }
}
