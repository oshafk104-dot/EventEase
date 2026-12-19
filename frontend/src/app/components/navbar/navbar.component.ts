import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { IconComponent } from '../shared/icon.component';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, IconComponent],
  template: `
    <aside class="sidebar">
      <div class="sidebar-brand">
        <a class="brand-link" routerLink="/dashboard" aria-label="EventEase home" (click)="menuOpen = false">
          <span class="brand-mark"><app-icon name="layers"></app-icon></span>
          <span><span class="brand-title">EventEase</span><span class="brand-subtitle">BMSCE WORKSPACE</span></span>
        </a>
        <button class="menu-toggle" type="button" aria-label="Toggle navigation" [attr.aria-expanded]="menuOpen" (click)="menuOpen = !menuOpen">
          <app-icon [name]="menuOpen ? 'close' : 'menu'"></app-icon>
        </button>
      </div>
      <div class="sidebar-content" [class.is-open]="menuOpen">
        <div class="nav-caption">{{ attendee ? 'Attendee workspace' : 'Workspace' }}</div>
        <nav class="side-nav" aria-label="Main navigation">
          @for (item of links; track item.route) {
            <a [routerLink]="item.route" routerLinkActive="selected" [routerLinkActiveOptions]="{exact: true}" [attr.aria-label]="item.label" [attr.data-label]="item.label" (click)="menuOpen = false">
              <app-icon [name]="item.icon"></app-icon><span>{{ item.label }}</span>
            </a>
          }
        </nav>
        <div class="sidebar-footer">
          <span class="footer-mark"><app-icon name="activity"></app-icon></span>
          <span><strong>Campus workspace</strong><small>{{ attendee ? 'Attendee access' : 'Event management' }}</small></span>
        </div>
      </div>
    </aside>
  `
})
export class NavbarComponent {
  private auth = inject(AuthService);
  get attendee() { return this.auth.user()?.role === 'ATTENDEE'; }
  menuOpen = false;
  private adminLinks = [
    { label: 'Dashboard', route: '/dashboard', icon: 'dashboard' },
    { label: 'Events', route: '/events', icon: 'events' },
    { label: 'Venues', route: '/venues', icon: 'venues' },
    { label: 'Speakers', route: '/speakers', icon: 'speakers' },
    { label: 'Sessions', route: '/sessions', icon: 'sessions' },
    { label: 'Registrations', route: '/registrations', icon: 'registrations' }
  ];
  get links() {
    return this.attendee ? [{ label: 'My events', route: '/my-events', icon: 'events' }] : this.adminLinks;
  }
}
