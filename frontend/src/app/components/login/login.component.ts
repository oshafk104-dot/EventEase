import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ThemeService } from '../../services/theme.service';
import { IconComponent } from '../shared/icon.component';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, IconComponent],
  template: `
    <main class="login-page">
      <button class="icon-button login-theme" type="button" (click)="theme.toggle()" aria-label="Toggle color theme"><app-icon [name]="theme.theme() === 'dark' ? 'sun' : 'moon'"></app-icon></button>
      <section class="login-card">
        <div class="login-brand"><span class="brand-mark"><app-icon name="layers"></app-icon></span><strong>EventEase</strong></div>
        <div class="section-kicker">BMSCE workspace</div>
        <h1>Welcome back</h1>
        <p>Sign in to your management or attendee workspace.</p>
        <form (ngSubmit)="submit()" #form="ngForm">
          <label>Username<input class="form-control" name="username" autocomplete="username" [(ngModel)]="username" required></label>
          <label>Password<input class="form-control" name="password" autocomplete="current-password" type="password" [(ngModel)]="password" required></label>
          @if (error) { <p class="login-error" role="alert">{{ error }}</p> }
          <button class="login-submit" type="submit" [disabled]="form.invalid || busy">{{ busy ? 'Signing in…' : 'Sign in' }} <app-icon name="arrow"></app-icon></button>
        </form>
      </section>
    </main>
  `
})
export class LoginComponent {
  readonly theme = inject(ThemeService);
  private auth = inject(AuthService);
  private router = inject(Router);
  username = '';
  password = '';
  busy = false;
  error = '';
  submit() {
    if (this.busy) return;
    this.busy = true;
    this.error = '';
    this.auth.login(this.username.trim(), this.password).subscribe({
      next: user => { this.busy = false; this.password = ''; void this.router.navigate([user.role === 'ATTENDEE' ? '/my-events' : '/dashboard']); },
      error: e => { this.busy = false; this.error = e.message || 'Unable to sign in. Check that the backend is running.'; }
    });
  }
}
