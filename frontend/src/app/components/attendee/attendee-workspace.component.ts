import { Component, HostListener, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { AttendeeEvent, AttendeeProfile, AttendeeService, PublicSession } from '../../services/attendee.service';
import { Registration } from '../../models';
import { IconComponent } from '../shared/icon.component';

@Component({
  selector: 'app-attendee-workspace',
  standalone: true,
  imports: [CommonModule, FormsModule, IconComponent],
  template: `
    <section class="attendee-workspace">
      <header class="attendee-hero">
        <div class="section-kicker">BMSCE attendee portal</div>
        <h1>My event workspace</h1>
        <p>Discover campus events, explore timetables and manage your registrations.</p>
        @if (profile) { <span class="attendee-profile"><app-icon name="speakers"></app-icon> {{ profile.name }} · {{ profile.email }}</span> }
      </header>
      <div class="attendee-tabs" role="tablist" aria-label="Attendee workspace">
        <button type="button" role="tab" [attr.aria-selected]="tab === 'today'" [class.active]="tab === 'today'" (click)="tab = 'today'">Today</button>
        <button type="button" role="tab" [attr.aria-selected]="tab === 'browse'" [class.active]="tab === 'browse'" (click)="tab = 'browse'">Upcoming events</button>
        <button type="button" role="tab" [attr.aria-selected]="tab === 'mine'" [class.active]="tab === 'mine'" (click)="tab = 'mine'">My registrations ({{ registrations.length }})</button>
      </div>
      @if (notice) { <p class="attendee-notice" role="status">{{ notice }}</p> }
      @if (error) { <p class="alert alert-danger" role="alert">{{ error }}</p> }
      @if (loading) { <div class="panel loading-card">Loading your workspace…</div> }
      @else if (tab !== 'mine') {
        <div class="attendee-toolbar">
          <label class="schedule-search"><app-icon name="search"></app-icon><input type="search" placeholder="Search events or types" [(ngModel)]="search"></label>
          <span>{{ filtered.length }} available events</span>
        </div>
        <div class="attendee-grid">
          @for (item of filtered; track item.event.eventId) {
            <article class="attendee-event panel">
              <div class="attendee-card-top"><span class="status-pill status-PUBLISHED">Published</span><small>{{ item.event.eventType || 'Event' }}</small></div>
              <h2>{{ item.event.eventName }}</h2>
              <p>{{ item.event.description || 'Explore the timetable and registration options for this event.' }}</p>
              <div class="attendee-meta"><span><app-icon name="events"></app-icon> {{ item.event.startDate | date:'MMM d, y' }}</span>
                <span>{{ item.seatsRemaining }} seats left</span></div>
              <button type="button" class="btn btn-secondary" (click)="open(item)">View event <app-icon name="arrow"></app-icon></button>
            </article>
          } @empty { <p class="panel-empty">No published events match your search.</p> }
        </div>
      } @else {
        <div class="attendee-grid">
          @for (reg of registrations; track reg.registrationId) {
            <article class="attendee-event panel">
              <div class="attendee-card-top"><span class="status-pill status-{{ reg.registrationStatus }}">{{ reg.registrationStatus }}</span><small>Booking #{{ reg.registrationId }}</small></div>
              <h2>{{ reg.event?.eventName }}</h2>
              <p>{{ reg.event?.startDate | date:'MMM d, y' }} · {{ reg.event?.eventType }}</p>
              @if (reg.sessionSelection) { <p>Session: {{ reg.sessionSelection }}</p> }
              @if (reg.registrationStatus === 'ACTIVE') {
                <button type="button" class="btn btn-outline-danger" (click)="pendingCancel = reg">Cancel registration</button>
              }
            </article>
          } @empty { <p class="panel-empty">You have no registrations yet. Explore events to book a place.</p> }
        </div>
      }
    </section>
    @if (selected; as item) {
      <div class="attendee-overlay" (click)="close()">
        <section class="attendee-dialog panel" role="dialog" aria-modal="true" aria-label="Event details" (click)="$event.stopPropagation()">
          <div class="attendee-dialog-head"><div><div class="section-kicker">Event details</div><h2>{{ item.event.eventName }}</h2></div>
            <button class="icon-button" type="button" aria-label="Close details" (click)="close()"><app-icon name="close"></app-icon></button></div>
          <p>{{ item.event.description }}</p>
          <div class="attendee-meta"><span>{{ item.event.startDate | date:'mediumDate' }} – {{ item.event.endDate | date:'mediumDate' }}</span><span>{{ item.seatsRemaining }} seats left</span></div>
          <h3>Session timetable</h3>
          @if (sessionsLoading) { <p>Loading sessions…</p> }
          @else {
            @for (session of sessions; track session.title + session.start) {
              <div class="attendee-session"><strong>{{ session.title }}</strong><small>{{ session.start | date:'MMM d, h:mm a' }} · {{ session.venue }} · {{ session.speaker }}</small></div>
            } @empty { <p class="panel-empty">No sessions scheduled yet.</p> }
          }
          @if (sessions.length) {
            <label class="attendee-select">Preferred session (optional)
              <select class="form-select" [(ngModel)]="selection"><option value="">No preference</option>
                @for (session of sessions; track session.title + session.start) { <option [value]="session.title">{{ session.title }}</option> }
              </select>
            </label>
          }
          @if (dialogError) { <p class="alert alert-danger" role="alert">{{ dialogError }}</p> }
          <div class="attendee-dialog-actions">
            <button class="btn btn-secondary" type="button" (click)="close()">Close</button>
            <button class="btn btn-primary" type="button" [disabled]="busy || item.seatsRemaining < 1 || alreadyBooked(item)"
              (click)="register(item)">{{ alreadyBooked(item) ? 'Already registered' : item.seatsRemaining < 1 ? 'Event full' : 'Register for event' }}</button>
          </div>
        </section>
      </div>
    }
    @if (pendingCancel) {
      <div class="attendee-overlay" (click)="pendingCancel = null">
        <section class="attendee-dialog panel" role="dialog" aria-modal="true" aria-label="Cancel registration" (click)="$event.stopPropagation()">
          <h2>Cancel registration?</h2><p>Your place for {{ pendingCancel.event?.eventName }} will be released.</p>
          <div class="attendee-dialog-actions"><button class="btn btn-secondary" type="button" (click)="pendingCancel = null">Keep booking</button>
            <button class="btn btn-outline-danger" type="button" [disabled]="busy" (click)="cancel()">Confirm cancellation</button></div>
        </section>
      </div>
    }
  `
})
export class AttendeeWorkspaceComponent implements OnInit {
  private api = inject(AttendeeService);
  profile?: AttendeeProfile;
  events: AttendeeEvent[] = [];
  registrations: Registration[] = [];
  sessions: PublicSession[] = [];
  selected?: AttendeeEvent;
  pendingCancel: Registration | null = null;
  tab: 'today' | 'browse' | 'mine' = 'browse';
  private todayIds = new Set<number>();
  private upcomingIds = new Set<number>();
  search = '';
  selection = '';
  loading = true;
  sessionsLoading = false;
  busy = false;
  error = '';
  dialogError = '';
  notice = '';

  ngOnInit() {
    this.api.profile().subscribe({ next: p => this.profile = p, error: () => {} });
    this.load();
  }
  load() {
    this.loading = true; this.error = '';
    forkJoin({ events: this.api.events(), today: this.api.feed('today'), upcoming: this.api.feed('upcoming') }).subscribe({
      next: result => { this.events = result.events; this.todayIds = new Set(result.today.map(e => e.eventId));
        this.upcomingIds = new Set(result.upcoming.map(e => e.eventId)); this.loadRegistrations(); },
      error: e => { this.loading = false; this.error = e.message || 'Could not load events.'; }
    });
  }
  private loadRegistrations() {
    this.api.registrations().subscribe({
      next: regs => { this.registrations = regs; this.loading = false; },
      error: e => { this.loading = false; this.error = e.message || 'Could not load registrations.'; }
    });
  }
  get filtered() {
    const term = this.search.trim().toLowerCase();
    const ids = this.tab === 'today' ? this.todayIds : this.upcomingIds;
    return this.events.filter(x => ids.has(x.event.eventId!) && (!term || [x.event.eventName, x.event.eventCode, x.event.eventType || '']
      .some(v => v.toLowerCase().includes(term))));
  }
  alreadyBooked(item: AttendeeEvent) {
    return this.registrations.some(r => r.event?.eventId === item.event.eventId && r.registrationStatus === 'ACTIVE');
  }
  open(item: AttendeeEvent) {
    if (!item.event.eventId) return;
    this.selected = item; this.sessions = []; this.selection = ''; this.dialogError = ''; this.sessionsLoading = true;
    this.api.sessions(item.event.eventId).subscribe({
      next: s => { this.sessions = s; this.sessionsLoading = false; },
      error: e => { this.sessionsLoading = false; this.dialogError = e.message || 'Could not load sessions.'; }
    });
  }
  close() { if (!this.busy) this.selected = undefined; }
  register(item: AttendeeEvent) {
    if (!item.event.eventId || this.busy) return;
    this.busy = true; this.dialogError = '';
    this.api.register(item.event.eventId, this.selection).subscribe({
      next: () => { this.busy = false; this.selected = undefined; this.notice = 'Registration confirmed.'; this.tab = 'mine'; this.load(); },
      error: e => { this.busy = false; this.dialogError = e.message || 'Registration failed.'; }
    });
  }
  cancel() {
    if (!this.pendingCancel?.registrationId || this.busy) return;
    this.busy = true;
    this.api.cancel(this.pendingCancel.registrationId).subscribe({
      next: () => { this.busy = false; this.pendingCancel = null; this.notice = 'Registration cancelled.'; this.load(); },
      error: e => { this.busy = false; this.pendingCancel = null; this.error = e.message || 'Cancellation failed.'; }
    });
  }
  @HostListener('document:keydown.escape') escape() {
    if (this.pendingCancel && !this.busy) this.pendingCancel = null;
    else this.close();
  }
}
