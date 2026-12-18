import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { EventService } from '../../services/event.service';
import { VenueService } from '../../services/venue.service';
import { SpeakerService } from '../../services/speaker.service';
import { SessionService } from '../../services/session.service';
import { Event, Venue, Speaker, Session } from '../../models';

@Component({
  selector: 'app-session-timetable',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h2 class="mb-0">Session Timetable</h2>
      <button class="btn btn-primary" [disabled]="!selectedEvent" (click)="openCreate()">+ Schedule Session</button>
    </div>

    <div class="card mb-3"><div class="card-body row g-2 align-items-end">
      <div class="col-md-6">
        <label class="form-label">Select Event</label>
        <select class="form-select" [(ngModel)]="selectedEvent" (change)="onEventChange()">
          <option [ngValue]="undefined">-- choose --</option>
          <option *ngFor="let e of events" [ngValue]="e">{{ e.eventCode }} — {{ e.eventName }}</option>
        </select>
      </div>
    </div></div>

    @if (errorMsg) { <div class="alert alert-danger">{{ errorMsg }}</div> }

    @if (selectedEvent) {
      @if (sessions.length) {
        <div class="card"><div class="card-body p-0">
          <table class="table table-hover mb-0">
            <thead><tr><th>Title</th><th>Venue</th><th>Speaker</th><th>Start</th><th>End</th><th>Capacity</th><th>Actions</th></tr></thead>
            <tbody>
              @for (s of sessions; track s.sessionId) {
                <tr>
                  <td>{{ s.sessionTitle }}</td><td>{{ s.venue?.venueName }}</td><td>{{ s.speaker?.speakerName }}</td>
                  <td>{{ s.startDateTime }}</td><td>{{ s.endDateTime }}</td><td>{{ s.sessionCapacity }}</td>
                  <td><button class="btn btn-sm btn-outline-danger" (click)="remove(s)">Delete</button></td>
                </tr>
              }
            </tbody>
          </table>
        </div></div>
      } @else { <p class="text-muted">No sessions scheduled for this event yet.</p> }
    }

    @if (showForm) {
      <div class="modal d-block" tabindex="-1" style="background:rgba(0,0,0,.5)">
        <div class="modal-dialog modal-lg">
          <div class="modal-content">
            <form [formGroup]="form" (ngSubmit)="save()">
              <div class="modal-header"><h5 class="modal-title">Schedule Session</h5>
                <button type="button" class="btn-close" (click)="closeForm()"></button></div>
              <div class="modal-body row g-3">
                <div class="col-md-12"><label class="form-label">Event</label>
                  <input class="form-control" [value]="selectedEvent?.eventName" disabled></div>
                <div class="col-md-6"><label class="form-label">Venue *</label>
                  <select class="form-select" formControlName="venueId" [class.is-invalid]="invalid('venueId')">
                    <option [ngValue]="null">-- choose --</option>
                    <option *ngFor="let v of venues" [ngValue]="v.venueId">{{ v.venueName }} ({{ v.city }})</option>
                  </select>
                  @if (invalid('venueId')) { <div class="text-danger small">Required</div> }</div>
                <div class="col-md-6"><label class="form-label">Speaker *</label>
                  <select class="form-select" formControlName="speakerId" [class.is-invalid]="invalid('speakerId')">
                    <option [ngValue]="null">-- choose --</option>
                    <option *ngFor="let sp of speakers" [ngValue]="sp.speakerId">{{ sp.speakerName }}</option>
                  </select>
                  @if (invalid('speakerId')) { <div class="text-danger small">Required</div> }</div>
                <div class="col-12"><label class="form-label">Session Title *</label>
                  <input class="form-control" formControlName="sessionTitle" [class.is-invalid]="invalid('sessionTitle')">
                  @if (invalid('sessionTitle')) { <div class="text-danger small">{{ err('sessionTitle') }}</div> }</div>
                <div class="col-md-6"><label class="form-label">Start *</label>
                  <input type="datetime-local" class="form-control" formControlName="startDateTime" [class.is-invalid]="invalid('startDateTime')">
                  @if (invalid('startDateTime')) { <div class="text-danger small">Required</div> }</div>
                <div class="col-md-6"><label class="form-label">End *</label>
                  <input type="datetime-local" class="form-control" formControlName="endDateTime" [class.is-invalid]="invalid('endDateTime')">
                  @if (invalid('endDateTime')) { <div class="text-danger small">Required</div> }</div>
                <div class="col-md-6"><label class="form-label">Capacity *</label>
                  <input type="number" class="form-control" formControlName="sessionCapacity" [class.is-invalid]="invalid('sessionCapacity')">
                  @if (invalid('sessionCapacity')) { <div class="text-danger small">{{ err('sessionCapacity') }}</div> }</div>
              </div>
              <div class="modal-footer">
                @if (formError) { <span class="text-danger me-auto small">{{ formError }}</span> }
                <button type="button" class="btn btn-light" (click)="closeForm()">Close</button>
                <button type="submit" class="btn btn-primary" [disabled]="form.invalid">Schedule</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    }
  `
})
export class SessionTimetableComponent implements OnInit {
  events: Event[] = [];
  venues: Venue[] = [];
  speakers: Speaker[] = [];
  sessions: Session[] = [];
  selectedEvent?: Event;
  showForm = false;
  errorMsg = ''; formError = '';
  form: FormGroup;

  constructor(private evSvc: EventService, private vSvc: VenueService, private spSvc: SpeakerService,
              private sSvc: SessionService, private fb: FormBuilder) {
    this.form = this.fb.group({
      venueId: [null, [Validators.required]],
      speakerId: [null, [Validators.required]],
      sessionTitle: ['', [Validators.required, Validators.maxLength(150)]],
      startDateTime: ['', [Validators.required]],
      endDateTime: ['', [Validators.required]],
      sessionCapacity: [null, [Validators.required, Validators.min(1)]]
    });
  }

  ngOnInit(): void {
    this.evSvc.getAll().subscribe(d => (this.events = d));
    this.vSvc.getAll().subscribe(d => (this.venues = d));
    this.spSvc.getAll().subscribe(d => (this.speakers = d));
  }

  onEventChange(): void {
    if (this.selectedEvent?.eventId) {
      this.sSvc.getByEvent(this.selectedEvent.eventId).subscribe(d => (this.sessions = d));
    } else { this.sessions = []; }
  }

  openCreate(): void {
    if (!this.selectedEvent) return;
    this.form.reset();
    this.formError = ''; this.showForm = true;
  }
  closeForm(): void { this.showForm = false; }

  invalid(f: string): boolean { const c = this.form.get(f); return !!c?.invalid && (c.touched || c.dirty); }
  err(f: string): string {
    const c = this.form.get(f);
    if (!c || !c.errors) return '';
    if (c.errors['required']) return 'Required';
    if (c.errors['min']) return 'Must be at least ' + c.errors['min'].min;
    if (c.errors['maxLength']) return 'Too long';
    return 'Invalid';
  }

  // datetime-local gives "YYYY-MM-DDTHH:mm"; backend needs seconds.
  private normalize(dt: string): string { return dt.length === 16 ? dt + ':00' : dt; }

  save(): void {
    if (this.form.invalid || !this.selectedEvent?.eventId) { this.form.markAllAsTouched(); return; }
    const payload: Session = {
      eventId: this.selectedEvent.eventId,
      venueId: this.form.value.venueId,
      speakerId: this.form.value.speakerId,
      sessionTitle: this.form.value.sessionTitle,
      startDateTime: this.normalize(this.form.value.startDateTime),
      endDateTime: this.normalize(this.form.value.endDateTime),
      sessionCapacity: this.form.value.sessionCapacity
    };
    this.sSvc.create(payload).subscribe({
      next: () => { this.showForm = false; this.onEventChange(); },
      error: (e) => (this.formError = e.message)
    });
  }

  remove(s: Session): void {
    if (!s.sessionId) return;
    this.sSvc.delete(s.sessionId).subscribe({
      next: () => this.onEventChange(),
      error: (e) => (this.errorMsg = e.message)
    });
  }
}
