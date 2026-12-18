import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { EventService } from '../../services/event.service';
import { SessionService } from '../../services/session.service';
import { RegistrationService } from '../../services/registration.service';
import { Event, Session, RegistrationStatus } from '../../models';
import { ConfirmDialogComponent } from '../shared/confirm-dialog.component';

@Component({
  selector: 'app-event-list',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, ConfirmDialogComponent],
  template: `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h2 class="mb-0">Events</h2>
      <button class="btn btn-primary" (click)="openCreate()">+ Create Event</button>
    </div>

    <div class="card mb-3"><div class="card-body row g-2">
      <div class="col-md-4">
        <select class="form-select" [(ngModel)]="status" (change)="load()">
          <option value="">All statuses</option>
          <option *ngFor="let s of statuses" [value]="s">{{ s }}</option>
        </select>
      </div>
      <div class="col-md-4"><input class="form-control" placeholder="Type (e.g. Conference)" [(ngModel)]="type" (keyup.enter)="load()"></div>
      <div class="col-md-4"><button class="btn btn-secondary" (click)="load()">Search</button>
        <button class="btn btn-light ms-2" (click)="reset()">Reset</button></div>
    </div></div>

    @if (errorMsg) { <div class="alert alert-danger">{{ errorMsg }}</div> }

    <div class="card"><div class="card-body p-0">
      <table class="table table-hover mb-0">
        <thead><tr><th>ID</th><th>Code</th><th>Name</th><th>Type</th><th>Start</th><th>End</th><th>Status</th><th>Capacity</th><th>Actions</th></tr></thead>
        <tbody>
          @for (e of events; track e.eventId) {
            <tr>
              <td>{{ e.eventId }}</td><td>{{ e.eventCode }}</td><td>{{ e.eventName }}</td>
              <td>{{ e.eventType || '-' }}</td><td>{{ e.startDate }}</td><td>{{ e.endDate }}</td>
              <td><span class="status-pill status-{{ e.eventStatus }}">{{ e.eventStatus }}</span></td>
              <td>{{ e.eventCapacity }}</td>
              <td>
                <button class="btn btn-sm btn-info me-1" (click)="openDetail(e)">Details</button>
                <button class="btn btn-sm btn-outline-primary me-1" (click)="openEdit(e)">Edit</button>
                <button class="btn btn-sm btn-outline-danger" (click)="askDelete(e)">Delete</button>
              </td>
            </tr>
          } @empty { <tr><td colspan="9" class="text-muted p-3">No events found.</td></tr> }
        </tbody>
      </table>
    </div></div>

    <!-- Create / Edit -->
    @if (showForm) {
      <div class="modal d-block" tabindex="-1" style="background:rgba(0,0,0,.5)">
        <div class="modal-dialog modal-lg">
          <div class="modal-content">
            <form [formGroup]="form" (ngSubmit)="save()">
              <div class="modal-header">
                <h5 class="modal-title">{{ editingId ? 'Edit Event' : 'Create Event' }}</h5>
                <button type="button" class="btn-close" (click)="closeForm()"></button>
              </div>
              <div class="modal-body row g-3">
                <div class="col-md-6"><label class="form-label">Event Code *</label>
                  <input class="form-control" formControlName="eventCode" [class.is-invalid]="invalid('eventCode')">
                  @if (invalid('eventCode')) { <div class="text-danger small">{{ err('eventCode') }}</div> }</div>
                <div class="col-md-6"><label class="form-label">Event Name *</label>
                  <input class="form-control" formControlName="eventName" [class.is-invalid]="invalid('eventName')">
                  @if (invalid('eventName')) { <div class="text-danger small">{{ err('eventName') }}</div> }</div>
                <div class="col-md-6"><label class="form-label">Type</label>
                  <input class="form-control" formControlName="eventType" [class.is-invalid]="invalid('eventType')">
                  @if (invalid('eventType')) { <div class="text-danger small">{{ err('eventType') }}</div> }</div>
                <div class="col-md-6"><label class="form-label">Capacity (policy) *</label>
                  <input type="number" class="form-control" formControlName="eventCapacity" [class.is-invalid]="invalid('eventCapacity')">
                  @if (invalid('eventCapacity')) { <div class="text-danger small">{{ err('eventCapacity') }}</div> }</div>
                <div class="col-md-6"><label class="form-label">Start Date *</label>
                  <input type="date" class="form-control" formControlName="startDate" [class.is-invalid]="invalid('startDate')">
                  @if (invalid('startDate')) { <div class="text-danger small">{{ err('startDate') }}</div> }</div>
                <div class="col-md-6"><label class="form-label">End Date *</label>
                  <input type="date" class="form-control" formControlName="endDate" [class.is-invalid]="invalid('endDate')">
                  @if (invalid('endDate')) { <div class="text-danger small">{{ err('endDate') }}</div> }</div>
                <div class="col-md-6"><label class="form-label">Status *</label>
                  <select class="form-select" formControlName="eventStatus">
                    <option *ngFor="let s of statuses" [value]="s">{{ s }}</option>
                  </select></div>
                <div class="col-12"><label class="form-label">Description</label>
                  <textarea class="form-control" rows="2" formControlName="description" [class.is-invalid]="invalid('description')"></textarea>
                  @if (invalid('description')) { <div class="text-danger small">{{ err('description') }}</div> }</div>
              </div>
              <div class="modal-footer">
                @if (formError) { <span class="text-danger me-auto small">{{ formError }}</span> }
                <button type="button" class="btn btn-light" (click)="closeForm()">Close</button>
                <button type="submit" class="btn btn-primary" [disabled]="form.invalid">Save</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    }

    <!-- Detail -->
    @if (detailEvent) {
      <div class="modal d-block" tabindex="-1" style="background:rgba(0,0,0,.5)">
        <div class="modal-dialog modal-xl">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title">{{ detailEvent.eventName }} <small class="text-muted">({{ detailEvent.eventCode }})</small></h5>
              <button type="button" class="btn-close" (click)="detailEvent = undefined"></button>
            </div>
            <div class="modal-body">
              <div class="row mb-3">
                <div class="col-md-3"><strong>Status:</strong> <span class="status-pill status-{{ detailEvent.eventStatus }}">{{ detailEvent.eventStatus }}</span></div>
                <div class="col-md-3"><strong>Dates:</strong> {{ detailEvent.startDate }} → {{ detailEvent.endDate }}</div>
                <div class="col-md-3"><strong>Capacity:</strong> {{ detailEvent.eventCapacity }}</div>
                <div class="col-md-3"><strong>Registrations:</strong> {{ activeCount }} active / {{ totalRegs }} total</div>
              </div>
              <h6>Sessions (timetable)</h6>
              @if (sessions.length) {
                <table class="table table-sm">
                  <thead><tr><th>Title</th><th>Venue</th><th>Speaker</th><th>Start</th><th>End</th><th>Capacity</th></tr></thead>
                  <tbody>
                    @for (s of sessions; track s.sessionId) {
                      <tr>
                        <td>{{ s.sessionTitle }}</td><td>{{ s.venue?.venueName }}</td><td>{{ s.speaker?.speakerName }}</td>
                        <td>{{ s.startDateTime }}</td><td>{{ s.endDateTime }}</td><td>{{ s.sessionCapacity }}</td>
                      </tr>
                    }
                  </tbody>
                </table>
              } @else { <p class="text-muted">No sessions scheduled yet.</p> }
            </div>
            <div class="modal-footer"><button class="btn btn-light" (click)="detailEvent = undefined">Close</button></div>
          </div>
        </div>
      </div>
    }

    @if (showConfirm) {
      <app-confirm-dialog title="Delete Event"
        [message]="'Delete event ' + (pending?.eventName) + '? Permitted only if it has no sessions or registrations.'"
        (confirm)="doDelete()" (cancel)="showConfirm=false"></app-confirm-dialog>
    }
  `
})
export class EventListComponent implements OnInit {
  events: Event[] = [];
  statuses: string[] = ['DRAFT', 'PUBLISHED', 'ONGOING', 'COMPLETED', 'CANCELLED'];
  status = ''; type = '';
  showForm = false; editingId?: number;
  showConfirm = false; pending?: Event;
  errorMsg = ''; formError = '';
  form: FormGroup;

  detailEvent?: Event; sessions: Session[] = []; activeCount = 0; totalRegs = 0;

  constructor(private svc: EventService, private fb: FormBuilder,
              private sessionSvc: SessionService, private regSvc: RegistrationService) {
    this.form = this.fb.group({
      eventCode: ['', [Validators.required, Validators.maxLength(20)]],
      eventName: ['', [Validators.required, Validators.maxLength(150)]],
      eventType: ['', [Validators.maxLength(60)]],
      eventCapacity: [null, [Validators.required, Validators.min(1)]],
      startDate: ['', [Validators.required]],
      endDate: ['', [Validators.required]],
      eventStatus: ['DRAFT', [Validators.required]],
      description: ['', [Validators.maxLength(500)]]
    });
  }

  ngOnInit(): void { this.load(); }
  load(): void {
    this.svc.search(this.status || undefined, this.type || undefined).subscribe({
      next: (d) => { this.events = d; this.errorMsg = ''; },
      error: (e) => (this.errorMsg = e.message)
    });
  }
  reset(): void { this.status = ''; this.type = ''; this.load(); }

  openCreate(): void { this.editingId = undefined; this.form.reset({ eventStatus: 'DRAFT' }); this.formError = ''; this.showForm = true; }
  openEdit(e: Event): void {
    this.editingId = e.eventId; this.formError = '';
    this.form.patchValue({ eventCode: e.eventCode, eventName: e.eventName, eventType: e.eventType, eventCapacity: e.eventCapacity, startDate: e.startDate, endDate: e.endDate, eventStatus: e.eventStatus, description: e.description });
    this.showForm = true;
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

  save(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const p = this.form.value as Event;
    const req = this.editingId ? this.svc.update(this.editingId, p) : this.svc.create(p);
    req.subscribe({ next: () => { this.showForm = false; this.load(); }, error: (e) => (this.formError = e.message) });
  }

  openDetail(e: Event): void {
    this.detailEvent = e; this.sessions = []; this.activeCount = 0; this.totalRegs = 0;
    if (e.eventId) {
      this.sessionSvc.getByEvent(e.eventId).subscribe(d => (this.sessions = d));
      this.regSvc.activeCount(e.eventId).subscribe(d => (this.activeCount = d.activeCount));
      this.regSvc.getByEvent(e.eventId).subscribe(d => (this.totalRegs = d.length));
    }
  }

  askDelete(e: Event): void { this.pending = e; this.showConfirm = true; }
  doDelete(): void {
    if (!this.pending?.eventId) return;
    this.svc.delete(this.pending.eventId).subscribe({
      next: () => { this.showConfirm = false; this.load(); },
      error: (e) => { this.errorMsg = e.message; this.showConfirm = false; }
    });
  }
}
