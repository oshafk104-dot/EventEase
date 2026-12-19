import { Component, inject } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { NavbarComponent } from './components/navbar/navbar.component';
import { IconComponent } from './components/shared/icon.component';
import { AuthService } from './services/auth.service';
import { ThemeService } from './services/theme.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent, IconComponent],
  template: `
    <div [class.app-shell]="!isLogin">
      @if (!isLogin) { <app-navbar></app-navbar> }
      <div [class.workspace]="!isLogin">
        @if (!isLogin) {
        <div class="workspace-topbar">
          <div class="breadcrumbs"><span>Workspace</span><app-icon name="chevron"></app-icon><strong>{{ sectionName }}</strong></div>
          <div class="topbar-actions">
            <div class="workspace-badge"><span></span> {{ auth.user()?.role === 'ATTENDEE' ? 'Attendee workspace' : 'Management workspace' }}</div>
            <button class="icon-button" type="button" (click)="theme.toggle()" aria-label="Toggle color theme" [title]="theme.theme() === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'"><app-icon [name]="theme.theme() === 'dark' ? 'sun' : 'moon'"></app-icon></button>
            <button class="account-button" type="button" (click)="signOut()" title="Sign out"><span class="avatar">{{ (auth.user()?.username || 'A').charAt(0).toUpperCase() }}</span><span>{{ auth.user()?.username || 'Account' }}</span><app-icon name="logout"></app-icon></button>
          </div>
        </div>
        }
        <div [class.page-section]="!isLogin">
          <router-outlet></router-outlet>
        </div>
      </div>
    </div>
  `
})
export class AppComponent {
  readonly auth = inject(AuthService);
  readonly theme = inject(ThemeService);
  constructor(private router: Router) {}
  get isLogin() { return this.router.url.startsWith('/login'); }
  signOut() { this.auth.logout().subscribe({ error: () => this.auth.expired() }); }
  get sectionName(): string {
    const section = this.router.url.split('/')[1]?.split(/[?#]/)[0] || 'dashboard';
    return section.charAt(0).toUpperCase() + section.slice(1);
  }
}
