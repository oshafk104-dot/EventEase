import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { VenueService } from '../../services/venue.service';
import { Venue } from '../../models';
import { ConfirmDialogComponent } from '../shared/confirm-dialog.component';

@Component({
  selector: 'app-venue-list',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, ConfirmDialogComponent],
  template: `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h2 class="mb-0">Venue Directory</h2>
      <button class="btn btn-primary" (click)="openCreate()">+ Add Venue</button>
    </div>

    <div class="card mb-3"><div class="card-body row g-2">
      <div class="col-md-4"><input class="form-control" placeholder="City" [(ngModel)]="city" (keyup.enter)="load()"></div>
      <div class="col-md-4"><input class="form-control" placeholder="Venue code" [(ngModel)]="code" (keyup.enter)="load()"></div>
      <div class="col-md-4"><button class="btn btn-secondary me-2" (click)="load()">Search</button>
        <button class="btn btn-light" (click)="reset()">Reset</button></div>
    </div></div>

    @if (errorMsg) { <div class="alert alert-danger">{{ errorMsg }}</div> }

    <div class="card"><div class="card-body p-0">
      <table class="table table-hover mb-0">
        <thead><tr><th>ID</th><th>Code</th><th>Name</th><th>City</th><th>Capacity</th><th>Facilities</th><th>Actions</th></tr></thead>
        <tbody>
          @for (v of venues; track v.venueId) {
            <tr>
              <td>{{ v.venueId }}</td><td>{{ v.venueCode }}</td><td>{{ v.venueName }}</td>
              <td>{{ v.city || '-' }}</td><td>{{ v.capacity }}</td><td>{{ v.facilities || '-' }}</td>
              <td>
                <button class="btn btn-sm btn-outline-primary me-1" (click)="openEdit(v)">Edit</button>
                <button class="btn btn-sm btn-outline-danger" (click)="askDelete(v)">Delete</button>
              </td>
            </tr>
          } @empty { <tr><td colspan="7" class="text-muted p-3">No venues found.</td></tr> }
        </tbody>
      </table>
    </div></div>

    <!-- Create / Edit modal -->
    @if (showForm) {
      <div class="modal d-block" tabindex="-1" style="background:rgba(0,0,0,.5)">
        <div class="modal-dialog modal-lg">
          <div class="modal-content">
            <form [formGroup]="form" (ngSubmit)="save()">
              <div class="modal-header">
                <h5 class="modal-title">{{ editingId ? 'Edit Venue' : 'Add Venue' }}</h5>
                <button type="button" class="btn-close" (click)="closeForm()"></button>
              </div>
              <div class="modal-body row g-3">
                <div class="col-md-6">
                  <label class="form-label">Venue Code *</label>
                  <input class="form-control" formControlName="venueCode" [class.is-invalid]="invalid('venueCode')">
                  @if (invalid('venueCode')) { <div class="text-danger small">{{ err('venueCode') }}</div> }
                </div>
                <div class="col-md-6">
                  <label class="form-label">Venue Name *</label>
                  <input class="form-control" formControlName="venueName" [class.is-invalid]="invalid('venueName')">
                  @if (invalid('venueName')) { <div class="text-danger small">{{ err('venueName') }}</div> }
                </div>
                <div class="col-md-8">
                  <label class="form-label">Address</label>
                  <input class="form-control" formControlName="address" [class.is-invalid]="invalid('address')">
                  @if (invalid('address')) { <div class="text-danger small">{{ err('address') }}</div> }
                </div>
                <div class="col-md-4">
                  <label class="form-label">City</label>
                  <input class="form-control" formControlName="city" [class.is-invalid]="invalid('city')">
                  @if (invalid('city')) { <div class="text-danger small">{{ err('city') }}</div> }
                </div>
                <div class="col-md-6">
                  <label class="form-label">Capacity *</label>
                  <input type="number" class="form-control" formControlName="capacity" [class.is-invalid]="invalid('capacity')">
                  @if (invalid('capacity')) { <div class="text-danger small">{{ err('capacity') }}</div> }
                </div>
                <div class="col-md-6">
                  <label class="form-label">Facilities</label>
                  <input class="form-control" formControlName="facilities" [class.is-invalid]="invalid('facilities')">
                  @if (invalid('facilities')) { <div class="text-danger small">{{ err('facilities') }}</div> }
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
      <app-confirm-dialog title="Delete Venue"
        [message]="'Delete venue ' + (pendingDelete?.venueName) + '? This is only permitted if no sessions use it.'"
        (confirm)="doDelete()" (cancel)="showConfirm=false"></app-confirm-dialog>
    }
  `
})
export class VenueListComponent implements OnInit {
  venues: Venue[] = [];
  city = ''; code = '';
  showForm = false; editingId?: number;
  showConfirm = false; pendingDelete?: Venue;
  errorMsg = ''; formError = '';
  form: FormGroup;

  constructor(private svc: VenueService, private fb: FormBuilder) {
    this.form = this.fb.group({
      venueCode: ['', [Validators.required, Validators.maxLength(20)]],
      venueName: ['', [Validators.required, Validators.maxLength(120)]],
      address: ['', [Validators.maxLength(200)]],
      city: ['', [Validators.maxLength(80)]],
      capacity: [null, [Validators.required, Validators.min(1)]],
      facilities: ['', [Validators.maxLength(300)]]
    });
  }

  ngOnInit(): void { this.load(); }

  load(): void {
    this.svc.search(this.city || undefined, this.code || undefined).subscribe({
      next: (d) => { this.venues = d; this.errorMsg = ''; },
      error: (e) => (this.errorMsg = e.message)
    });
  }
  reset(): void { this.city = ''; this.code = ''; this.load(); }

  openCreate(): void { this.editingId = undefined; this.form.reset(); this.formError = ''; this.showForm = true; }
  openEdit(v: Venue): void {
    this.editingId = v.venueId; this.formError = '';
    this.form.patchValue({ venueCode: v.venueCode, venueName: v.venueName, address: v.address, city: v.city, capacity: v.capacity, facilities: v.facilities });
    this.showForm = true;
  }
  closeForm(): void { this.showForm = false; }

  invalid(f: string): boolean {
    const c = this.form.get(f);
    return !!c && (c.touched || c.dirty) && !!c.invalid;
  }
  err(f: string): string {
    const c = this.form.get(f);
    if (!c || !c.errors) return '';
    if (c.errors['required']) return 'This field is required';
    if (c.errors['min']) return 'Must be at least ' + c.errors['min'].min;
    if (c.errors['maxLength']) return 'Too long';
    return 'Invalid';
  }

  save(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const payload = this.form.value as Venue;
    const req = this.editingId ? this.svc.update(this.editingId, payload) : this.svc.create(payload);
    req.subscribe({
      next: () => { this.showForm = false; this.load(); },
      error: (e) => (this.formError = e.message)
    });
  }

  askDelete(v: Venue): void { this.pendingDelete = v; this.showConfirm = true; }
  doDelete(): void {
    if (!this.pendingDelete?.venueId) return;
    this.svc.delete(this.pendingDelete.venueId).subscribe({
      next: () => { this.showConfirm = false; this.load(); },
      error: (e) => { this.errorMsg = e.message; this.showConfirm = false; }
    });
  }
}
