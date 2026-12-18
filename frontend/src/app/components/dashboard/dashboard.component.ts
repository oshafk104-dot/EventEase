import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { DashboardService } from '../../services/dashboard.service';
import { DashboardSummary, UpcomingEvent } from '../../models';
import { IconComponent } from '../shared/icon.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, IconComponent],
  template: `
    @if (errorMsg) {
      <div class="alert alert-danger mb-3" role="alert"><strong>Dashboard data is unavailable.</strong> {{ errorMsg }}</div>
    }
    @if (s) {
      <section class="overview-hero" aria-label="Campus operations overview">
        <div class="hero-intro">
          <div class="section-kicker">Campus overview</div>
          <h1>Operations Dashboard</h1>
          <p>Your event activity at a glance.</p>
        </div>
        <div class="hero-content">
          <div class="hero-gauge-card">
            <strong>Published events</strong>
            <div class="hero-gauge" [style.--gauge]="publishedPercent + '%'">
              <div><b>{{ publishedPercent }}%</b><small>of all events</small></div>
            </div>
          </div>
          <div class="hero-metrics">
            @for (metric of metrics; track metric.label) {
              <a class="hero-metric" [routerLink]="metric.route">
                <span><app-icon [name]="metric.icon"></app-icon> {{ metric.label }}</span>
                <strong>{{ metric.value }}</strong>
                <small>View <app-icon name="arrow"></app-icon></small>
              </a>
            }
          </div>
        </div>
      </section>

      <section class="insights-grid" aria-label="Event insights">
        <section class="panel insight-panel">
          <div class="insight-heading"><div><div class="section-kicker">Attendance</div><h2>Registrations by event</h2></div><span class="insight-tag">Upcoming</span></div>
          <div class="comparison-list">
            @for (event of chartEvents; track event.eventId) {
              <button type="button" class="comparison-row" [class.is-selected]="selected?.eventId === event.eventId" (click)="selectFromChart(event.eventId)" [attr.aria-label]="event.eventName + ', ' + event.activeCount + ' active registrations. Show event details.'">
                <span class="comparison-name">{{ event.eventName }}</span>
                <span class="comparison-track"><span [style.width.%]="registrationWidth(event)"></span></span>
                <strong>{{ event.activeCount }}</strong>
              </button>
            } @empty { <p class="panel-empty">No upcoming events to compare.</p> }
          </div>
          @if (s.upcomingEvents.length > 4) {
            <button class="chart-more" type="button" (click)="showAllChart = !showAllChart" [attr.aria-expanded]="showAllChart">{{ showAllChart ? 'Show less' : 'Show all ' + s.upcomingEvents.length + ' events' }} <app-icon name="chevron"></app-icon></button>
          }
        </section>
        <section class="panel insight-panel">
          <div class="insight-heading"><div><div class="section-kicker">Portfolio</div><h2>Events by status</h2></div></div>
          <div class="donut-layout">
            <div class="status-donut" [style.background]="statusGradient" role="img" [attr.aria-label]="(selectedStatus || 'All statuses') + ': ' + statusTotal + ' total events'">
              <div class="donut-hole"><strong>{{ selectedStatus ? s.eventsByStatus[selectedStatus] : statusTotal }}</strong><small>{{ selectedStatus || 'Total' }}</small></div>
            </div>
            <div class="donut-legend">
              @for (key of statusKeys; track key) {
                <button type="button" [class.is-selected]="selectedStatus === key" [attr.aria-pressed]="selectedStatus === key" (click)="selectedStatus = selectedStatus === key ? '' : key">
                  <span class="legend-dot" [style.background]="statusColor(key)"></span><span>{{ key }}</span><strong>{{ s.eventsByStatus[key] }}</strong>
                </button>
              } @empty { <span class="panel-empty">No events yet.</span> }
            </div>
          </div>
          <div class="portfolio-actions">
            <div class="section-kicker">Quick actions</div>
            @if (s.eventsByStatus['DRAFT']) {
              <a routerLink="/events"><span>Review draft events</span><strong>{{ s.eventsByStatus['DRAFT'] }}</strong><app-icon name="arrow"></app-icon></a>
            }
            <a routerLink="/registrations"><span>Review registrations</span><strong>{{ s.activeRegistrationCount }} active</strong><app-icon name="arrow"></app-icon></a>
          </div>
        </section>
      </section>

      <section class="schedule-workspace">
        <div class="schedule-toolbar">
          <label class="schedule-search"><app-icon name="search"></app-icon><input type="search" placeholder="Search upcoming events" [(ngModel)]="search" aria-label="Search upcoming events"></label>
          <label class="toolbar-select"><span>Type</span>
            <select [(ngModel)]="typeFilter" aria-label="Filter events by type">
              <option value="">All types</option>
              @for (type of eventTypes; track type) { <option [value]="type">{{ type }}</option> }
            </select>
          </label>
          <label class="toolbar-select sort-select"><span>Sort</span>
            <select [(ngModel)]="sort" aria-label="Sort upcoming events">
              <option value="date">Start date</option>
              <option value="name">Event name</option>
            </select>
          </label>
        </div>
        <div class="schedule-layout">
          <section class="panel upcoming-panel">
            <div class="panel-heading">
              <div><div class="section-kicker">Schedule</div><h2>Upcoming events <span class="count-badge">{{ filteredEvents.length }}</span></h2></div>
              <a class="text-link" routerLink="/events">All events <app-icon name="arrow"></app-icon></a>
            </div>
            <div class="event-list">
              @for (event of filteredEvents; track event.eventId) {
                <button class="event-item" type="button" [class.is-selected]="selected?.eventId === event.eventId" [attr.aria-pressed]="selected?.eventId === event.eventId" (click)="selectedId = event.eventId">
                  <span class="date-tile"><strong>{{ event.startDate | date:'dd' }}</strong><small>{{ event.startDate | date:'MMM' }}</small></span>
                  <span class="event-info"><strong>{{ event.eventName }}</strong><small>{{ event.eventCode }} · {{ event.eventType || 'Event' }}</small></span>
                  <span class="event-capacity"><strong>{{ event.activeCount }} / {{ event.eventCapacity }}</strong><small>Registered</small><span class="mini-capacity"><span [style.width.%]="capacityPercent(event)"></span></span></span>
                  <span class="status-pill status-PUBLISHED">Published</span>
                </button>
              } @empty {
                <p class="panel-empty">{{ search || typeFilter ? 'No events match your filters.' : 'No upcoming published events yet.' }}</p>
              }
            </div>
          </section>

          <div class="dashboard-side">
            @if (selected; as event) {
              <section class="panel detail-panel">
                <div class="panel-heading"><div><div class="section-kicker">Selected event</div><h2>Event details</h2></div></div>
                <div class="detail-body">
                  <h3>{{ event.eventName }}</h3>
                  <span class="status-pill status-PUBLISHED">Published</span>
                  <div class="detail-stats">
                    <div><small>Event code</small><strong>{{ event.eventCode }}</strong></div>
                    <div><small>Starts</small><strong>{{ event.startDate | date:'MMM d, y' }}</strong></div>
                    <div><small>Ends</small><strong>{{ event.endDate | date:'MMM d, y' }}</strong></div>
                    <div><small>Capacity</small><strong>{{ event.eventCapacity }}</strong></div>
                  </div>
                  <div class="capacity-chart">
                    <div class="capacity-ring" [style.--percent]="capacityPercent(event) + '%'"><strong>{{ capacityPercent(event) }}%</strong></div>
                    <div><strong>Registration capacity</strong><small>{{ event.activeCount }} of {{ event.eventCapacity }} seats filled</small></div>
                  </div>
                </div>
              </section>
            }
          </div>
        </div>
      </section>
      <section class="people-strip" aria-label="People activity">
        <a routerLink="/speakers"><span>Speakers</span><strong>{{ s.speakerCount }}</strong></a>
        <a routerLink="/registrations"><span>Active registrations</span><strong class="text-success">{{ s.activeRegistrationCount }}</strong></a>
        <a routerLink="/registrations"><span>Cancelled registrations</span><strong class="text-danger">{{ s.cancelledRegistrationCount }}</strong></a>
      </section>
    } @else if (!errorMsg) {
      <div class="panel loading-card"><span class="loading-dot"></span> Loading your operations overview…</div>
    }
  `
})
export class DashboardComponent implements OnInit {
  s?: DashboardSummary;
  selectedId?: number;
  statusKeys: string[] = [];
  eventTypes: string[] = [];
  errorMsg = '';
  search = '';
  typeFilter = '';
  sort = 'date';
  selectedStatus = '';
  showAllChart = false;
  metrics: { label: string; value: number; route: string; icon: string; tone: string }[] = [];

  constructor(private ds: DashboardService) {}
  ngOnInit(): void {
    this.ds.summary().subscribe({
      next: (d) => {
        this.s = d;
        this.selectedId = d.upcomingEvents[0]?.eventId;
        this.statusKeys = Object.keys(d.eventsByStatus || {});
        this.eventTypes = [...new Set(d.upcomingEvents.map(e => e.eventType).filter((t): t is string => !!t))].sort();
        this.metrics = [
          { label: 'Events', value: d.eventCount, route: '/events', icon: 'events', tone: 'amber' },
          { label: 'Venues', value: d.venueCount, route: '/venues', icon: 'venues', tone: 'blue' },
          { label: 'Sessions', value: d.sessionCount, route: '/sessions', icon: 'sessions', tone: 'violet' },
          { label: 'Registrations', value: d.registrationCount, route: '/registrations', icon: 'registrations', tone: 'teal' }
        ];
      },
      error: (e) => { this.errorMsg = e.message || 'Check that the backend API is running on port 8080.'; }
    });
  }

  get filteredEvents(): UpcomingEvent[] {
    const term = this.search.trim().toLowerCase();
    return (this.s?.upcomingEvents || [])
      .filter(e => (!this.typeFilter || e.eventType === this.typeFilter) &&
        (!term || [e.eventName, e.eventCode, e.eventType || ''].some(v => v.toLowerCase().includes(term))))
      .sort((a, b) => this.sort === 'name' ? a.eventName.localeCompare(b.eventName) : a.startDate.localeCompare(b.startDate));
  }

  get selected(): UpcomingEvent | undefined {
    const events = this.filteredEvents;
    return events.find(event => event.eventId === this.selectedId) || events[0];
  }

  get chartEvents(): UpcomingEvent[] {
    const events = this.s?.upcomingEvents || [];
    return this.showAllChart ? events : events.slice(0, 4);
  }

  capacityPercent(event: UpcomingEvent): number {
    return event.eventCapacity > 0 ? Math.min(100, Math.round(event.activeCount / event.eventCapacity * 100)) : 0;
  }

  selectFromChart(id: number): void {
    this.search = '';
    this.typeFilter = '';
    this.selectedId = id;
  }

  registrationWidth(event: UpcomingEvent): number {
    const max = Math.max(1, ...(this.s?.upcomingEvents || []).map(e => e.activeCount));
    return Math.max(0, event.activeCount / max * 100);
  }

  get statusTotal(): number {
    return this.statusKeys.reduce((sum, key) => sum + (this.s?.eventsByStatus[key] ?? 0), 0);
  }

  get publishedPercent(): number {
    return this.statusTotal ? Math.round((this.s?.eventsByStatus['PUBLISHED'] || 0) / this.statusTotal * 100) : 0;
  }

  statusColor(key: string): string {
    const colors: Record<string, string> = { PUBLISHED: '#53bd88', DRAFT: '#8c9bad', ONGOING: '#83aef5', COMPLETED: '#b39be8', CANCELLED: '#ed8189' };
    return colors[key] || '#83aef5';
  }

  get statusGradient(): string {
    if (!this.statusTotal) return '#353c44';
    let offset = 0;
    const segments = this.statusKeys.map(key => {
      const start = offset;
      offset += (this.s?.eventsByStatus[key] ?? 0) / this.statusTotal * 100;
      return `${this.statusColor(key)} ${start}% ${offset}%`;
    });
    return `conic-gradient(${segments.join(', ')})`;
  }
}
