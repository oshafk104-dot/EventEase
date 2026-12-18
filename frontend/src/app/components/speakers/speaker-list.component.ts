import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { SpeakerService } from '../../services/speaker.service';
import { Speaker } from '../../models';
import { ConfirmDialogComponent } from '../shared/confirm-dialog.component';

@Component({
  selector: 'app-speaker-list',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, ConfirmDialogComponent],
  template: `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h2 class="mb-0">Speaker Directory</h2>
      <button class="btn btn-primary" (click)="openCreate()">+ Add Speaker</button>
    </div>

    <div class="card mb-3"><div class="card-body row g-2">
      <div class="col-md-8"><input class="form-control" placeholder="Search by name" [(ngModel)]="name" (keyup.enter)="load()"></div>
      <div class="col-md-4"><button class="btn btn-secondary" (click)="load()">Search</button>
        <button class="btn btn-light ms-2" (click)="reset()">Reset</button></div>
    </div></div>

    @if (errorMsg) { <div class="alert alert-danger">{{ errorMsg }}</div> }

    <div class="card"><div class="card-body p-0">
      <table class="table table-hover mb-0">
        <thead><tr><th>ID</th><th>Name</th><th>Organisation</th><th>Email</th><th>Phone</th><th>Expertise</th><th>Actions</th></tr></thead>
        <tbody>
          @for (s of speakers; track s.speakerId) {
            <tr>
              <td>{{ s.speakerId }}</td><td>{{ s.speakerName }}</td><td>{{ s.organisation || '-' }}</td>
              <td>{{ s.email || '-' }}</td><td>{{ s.phone || '-' }}</td><td>{{ s.expertise || '-' }}</td>
              <td>
                <button class="btn btn-sm btn-outline-primary me-1" (click)="openEdit(s)">Edit</button>
                <button class="btn btn-sm btn-outline-danger" (click)="askDelete(s)">Delete</button>
              </td>
            </tr>
          } @empty { <tr><td colspan="7" class="text-muted p-3">No speakers found.</td></tr> }
        </tbody>
      </table>
    </div></div>

    @if (showForm) {
      <div class="modal d-block" tabindex="-1" style="background:rgba(0,0,0,.5)">
        <div class="modal-dialog modal-lg">
          <div class="modal-content">
            <form [formGroup]="form" (ngSubmit)="save()">
              <div class="modal-header">
                <h5 class="modal-title">{{ editingId ? 'Edit Speaker' : 'Add Speaker' }}</h5>
                <button type="button" class="btn-close" (click)="closeForm()"></button>
              </div>
              <div class="modal-body row g-3">
                <div class="col-md-6">
                  <label class="form-label">Speaker Name *</label>
                  <input class="form-control" formControlName="speakerName" [class.is-invalid]="invalid('speakerName')">
                  @if (invalid('speakerName')) { <div class="text-danger small">{{ err('speakerName') }}</div> }
                </div>
                <div class="col-md-6">
                  <label class="form-label">Organisation</label>
                  <input class="form-control" formControlName="organisation">
                </div>
                <div class="col-md-6">
                  <label class="form-label">Email</label>
                  <input class="form-control" formControlName="email" [class.is-invalid]="invalid('email')">
                  @if (invalid('email')) { <div class="text-danger small">{{ err('email') }}</div> }
                </div>
                <div class="col-md-6">
                  <label class="form-label">Phone</label>
                  <input class="form-control" formControlName="phone">
                </div>
                <div class="col-12">
                  <label class="form-label">Expertise</label>
                  <input class="form-control" formControlName="expertise">
                </div>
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

    @if (showConfirm) {
      <app-confirm-dialog title="Delete Speaker"
        [message]="'Delete speaker ' + (pending?.speakerName) + '? Permitted only if not assigned to any session.'"
        (confirm)="doDelete()" (cancel)="showConfirm=false"></app-confirm-dialog>
    }
  `
})
export class SpeakerListComponent implements OnInit {
  speakers: Speaker[] = [];
  name = '';
  showForm = false; editingId?: number;
  showConfirm = false; pending?: Speaker;
  errorMsg = ''; formError = '';
  form: FormGroup;

  constructor(private svc: SpeakerService, private fb: FormBuilder) {
    this.form = this.fb.group({
      speakerName: ['', [Validators.required, Validators.maxLength(120)]],
      organisation: ['', [Validators.maxLength(150)]],
      email: ['', [Validators.email, Validators.maxLength(120)]],
      phone: ['', [Validators.maxLength(20)]],
      expertise: ['', [Validators.maxLength(200)]]
    });
  }

  ngOnInit(): void { this.load(); }
  load(): void {
    this.svc.search(this.name || undefined).subscribe({
      next: (d) => { this.speakers = d; this.errorMsg = ''; },
      error: (e) => (this.errorMsg = e.message)
    });
  }
  reset(): void { this.name = ''; this.load(); }

  openCreate(): void { this.editingId = undefined; this.form.reset(); this.formError = ''; this.showForm = true; }
  openEdit(s: Speaker): void {
    this.editingId = s.speakerId; this.formError = '';
    this.form.patchValue({ speakerName: s.speakerName, organisation: s.organisation, email: s.email, phone: s.phone, expertise: s.expertise });
    this.showForm = true;
  }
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
    const p = this.form.value as Speaker;
    const req = this.editingId ? this.svc.update(this.editingId, p) : this.svc.create(p);
    req.subscribe({ next: () => { this.showForm = false; this.load(); }, error: (e) => (this.formError = e.message) });
  }

  askDelete(s: Speaker): void { this.pending = s; this.showConfirm = true; }
  doDelete(): void {
    if (!this.pending?.speakerId) return;
    this.svc.delete(this.pending.speakerId).subscribe({
      next: () => { this.showConfirm = false; this.load(); },
      error: (e) => { this.errorMsg = e.message; this.showConfirm = false; }
    });
  }
}
