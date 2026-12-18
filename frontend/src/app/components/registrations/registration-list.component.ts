import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { EventService } from '../../services/event.service';
import { RegistrationService } from '../../services/registration.service';
import { Event, Registration, RegistrationStatus } from '../../models';
import { ConfirmDialogComponent } from '../shared/confirm-dialog.component';

@Component({
  selector: 'app-registration-list',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, ConfirmDialogComponent],
  template: `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h2 class="mb-0">Attendee Registrations</h2>
      <div>
        <button class="btn btn-outline-success me-2" (click)="exportCsv()">Export CSV</button>
        <button class="btn btn-primary" (click)="openCreate()">+ Register Attendee</button>
      </div>
    </div>

    <div class="card mb-3"><div class="card-body row g-2 align-items-end">
      <div class="col-md-4"><label class="form-label">Event</label>
        <select class="form-select" [(ngModel)]="eventId" (change)="load()">
          <option [ngValue]="undefined">All events</option>
          <option *ngFor="let e of events" [ngValue]="e.eventId">{{ e.eventCode }} — {{ e.eventName }}</option>
        </select></div>
      <div class="col-md-3"><label class="form-label">Status</label>
        <select class="form-select" [(ngModel)]="status" (change)="load()">
          <option value="">All</option>
          <option *ngFor="let s of statuses" [value]="s">{{ s }}</option>
        </select></div>
      <div class="col-md-3"><label class="form-label">Attendee name</label>
        <input class="form-control" [(ngModel)]="name" (keyup.enter)="load()"></div>
      <div class="col-md-2"><button class="btn btn-secondary w-100" (click)="load()">Search</button></div>
    </div></div>

    @if (errorMsg) { <div class="alert alert-danger">{{ errorMsg }}</div> }

    <div class="card"><div class="card-body p-0">
      <table class="table table-hover mb-0">
        <thead><tr><th>ID</th><th>Event</th><th>Attendee</th><th>Email</th><th>Phone</th><th>Sessions</th><th>Registered</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>
          @for (r of regs; track r.registrationId) {
            <tr>
              <td>{{ r.registrationId }}</td><td>{{ r.event?.eventCode }}</td><td>{{ r.attendeeName }}</td>
              <td>{{ r.attendeeEmail || '-' }}</td><td>{{ r.phone || '-' }}</td><td>{{ r.sessionSelection || '-' }}</td>
              <td>{{ r.registrationDate || '-' }}</td>
              <td><span class="status-pill status-{{ r.registrationStatus }}">{{ r.registrationStatus }}</span></td>
              <td>
                @if (r.registrationStatus === 'ACTIVE') {
                  <button class="btn btn-sm btn-warning me-1" (click)="cancel(r)">Cancel</button>
                }
                <button class="btn btn-sm btn-outline-danger" (click)="askDelete(r)">Delete</button>
              </td>
            </tr>
          } @empty { <tr><td colspan="9" class="text-muted p-3">No registrations found.</td></tr> }
        </tbody>
      </table>
    </div></div>

    @if (showForm) {
      <div class="modal d-block" tabindex="-1" style="background:rgba(0,0,0,.5)">
        <div class="modal-dialog modal-lg">
          <div class="modal-content">
            <form [formGroup]="form" (ngSubmit)="save()">
              <div class="modal-header"><h5 class="modal-title">Register Attendee</h5>
                <button type="button" class="btn-close" (click)="closeForm()"></button></div>
              <div class="modal-body row g-3">
                <div class="col-md-6"><label class="form-label">Event *</label>
                  <select class="form-select" formControlName="eventId" [class.is-invalid]="invalid('eventId')">
                    <option [ngValue]="null">-- choose --</option>
                    <option *ngFor="let e of events" [ngValue]="e.eventId">{{ e.eventCode }} (cap {{ e.eventCapacity }})</option>
                  </select>
                  @if (invalid('eventId')) { <div class="text-danger small">Required</div> }</div>
                <div class="col-md-6"><label class="form-label">Status</label>
                  <select class="form-select" formControlName="registrationStatus">
                    <option *ngFor="let s of statuses" [value]="s">{{ s }}</option>
                  </select></div>
                <div class="col-md-6"><label class="form-label">Attendee Name *</label>
                  <input class="form-control" formControlName="attendeeName" [class.is-invalid]="invalid('attendeeName')">
                  @if (invalid('attendeeName')) { <div class="text-danger small">{{ err('attendeeName') }}</div> }</div>
                <div class="col-md-6"><label class="form-label">Email</label>
                  <input class="form-control" formControlName="attendeeEmail" [class.is-invalid]="invalid('attendeeEmail')">
                  @if (invalid('attendeeEmail')) { <div class="text-danger small">{{ err('attendeeEmail') }}</div> }</div>
                <div class="col-md-6"><label class="form-label">Phone</label>
                  <input class="form-control" formControlName="phone"></div>
                <div class="col-md-6"><label class="form-label">Session Selection</label>
                  <input class="form-control" formControlName="sessionSelection" placeholder="e.g. Keynote, Workshop"></div>
              </div>
              <div class="modal-footer">
                @if (formError) { <span class="text-danger me-auto small">{{ formError }}</span> }
                <button type="button" class="btn btn-light" (click)="closeForm()">Close</button>
                <button type="submit" class="btn btn-primary" [disabled]="form.invalid">Register</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    }

    @if (showConfirm) {
      <app-confirm-dialog title="Delete Registration"
        [message]="'Permanently delete registration for ' + (pending?.attendeeName) + '?'"
        (confirm)="doDelete()" (cancel)="showConfirm=false"></app-confirm-dialog>
    }
  `
})
export class RegistrationListComponent implements OnInit {
  regs: Registration[] = [];
  events: Event[] = [];
  statuses: RegistrationStatus[] = ['ACTIVE', 'CANCELLED', 'WAITLIST'];
  eventId?: number; status = ''; name = '';
  showForm = false; showConfirm = false; pending?: Registration;
  errorMsg = ''; formError = '';
  form: FormGroup;

  constructor(private svc: RegistrationService, private evSvc: EventService, private fb: FormBuilder) {
    this.form = this.fb.group({
      eventId: [null, [Validators.required]],
      registrationStatus: ['ACTIVE'],
      attendeeName: ['', [Validators.required, Validators.maxLength(120)]],
      attendeeEmail: ['', [Validators.email, Validators.maxLength(120)]],
      phone: ['', [Validators.maxLength(20)]],
      sessionSelection: ['', [Validators.maxLength(300)]]
    });
  }

  ngOnInit(): void {
    this.evSvc.getAll().subscribe(d => (this.events = d));
    this.load();
  }

  load(): void {
    this.svc.search(this.eventId, this.status || undefined, this.name || undefined).subscribe({
      next: (d) => { this.regs = d; this.errorMsg = ''; },
      error: (e) => (this.errorMsg = e.message)
    });
  }

  openCreate(): void { this.form.reset({ registrationStatus: 'ACTIVE' }); this.formError = ''; this.showForm = true; }
  closeForm(): void { this.showForm = false; }

  invalid(f: string): boolean { const c = this.form.get(f); return !!c?.invalid && (c.touched || c.dirty); }
  err(f: string): string {
    const c = this.form.get(f);
    if (!c || !c.errors) return '';
    if (c.errors['required']) return 'Required';
    if (c.errors['email']) return 'Invalid email';
    if (c.errors['maxLength']) return 'Too long';
    return 'Invalid';
  }

  save(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const p = this.form.value as Registration;
    this.svc.create(p).subscribe({
      next: () => { this.showForm = false; this.load(); },
      error: (e) => (this.formError = e.message)
    });
  }

  cancel(r: Registration): void {
    if (!r.registrationId) return;
    this.svc.cancel(r.registrationId).subscribe({ next: () => this.load(), error: (e) => (this.errorMsg = e.message) });
  }

  askDelete(r: Registration): void { this.pending = r; this.showConfirm = true; }
  doDelete(): void {
    if (!this.pending?.registrationId) return;
    this.svc.delete(this.pending.registrationId).subscribe({
      next: () => { this.showConfirm = false; this.load(); },
      error: (e) => { this.errorMsg = e.message; this.showConfirm = false; }
    });
  }

  exportCsv(): void {
    const header = ['registrationId', 'eventCode', 'attendeeName', 'attendeeEmail', 'phone', 'sessionSelection', 'registrationDate', 'registrationStatus'];
    const rows = this.regs.map(r => [
      r.registrationId, r.event?.eventCode, r.attendeeName, r.attendeeEmail, r.phone, r.sessionSelection, r.registrationDate, r.registrationStatus
    ]);
    const csv = [header, ...rows].map(line => line.map(c => `"${c ?? ''}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'registrations.csv'; a.click();
    URL.revokeObjectURL(url);
  }
}
