import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TranslateModule } from '@ngx-translate/core';
import { DataService } from '../../core/services/data.service';
import { RealtimeService } from '../../core/services/realtime.service';
import { ClinicDto, ClinicQueueSummaryDto, DoctorDto } from '../../core/models';

@Component({
  selector: 'app-clinic-queue',
  standalone: true,
  imports: [CommonModule, FormsModule, DatePipe, MatIconModule, MatButtonModule, TranslateModule],
  template: `
    <div class="page-header">
      <div>
        <h1 class="page-title">Clinic Queue &amp; Walk-In</h1>
        <p class="page-subtitle">Manage today's live waiting room, check-ins, and walk-in patients</p>
      </div>
      <div class="flex flex-wrap gap-2">
        <button (click)="refresh()" class="btn-secondary btn-sm">
          <mat-icon class="!text-[18px]">refresh</mat-icon> Refresh
        </button>
        <button (click)="callNext()" [disabled]="!selectedClinicId || !selectedDoctorId || busy()" class="btn-primary btn-sm">
          <mat-icon class="!text-[18px]">campaign</mat-icon> Call Next Patient
        </button>
      </div>
    </div>

    <!-- Filters -->
    <div class="card p-4 mb-6 grid sm:grid-cols-3 gap-3 items-end">
      <div>
        <label class="label">Clinic</label>
        <select [(ngModel)]="selectedClinicId" (ngModelChange)="onClinicChange()" class="input">
          <option [ngValue]="0" disabled>Select clinic...</option>
          <option *ngFor="let c of clinics()" [ngValue]="c.id">{{ c.name }}</option>
        </select>
      </div>
      <div>
        <label class="label">Doctor</label>
        <select [(ngModel)]="selectedDoctorId" (ngModelChange)="refresh()" class="input">
          <option [ngValue]="0">All Doctors</option>
          <option *ngFor="let d of doctors()" [ngValue]="d.id">{{ d.fullName }}</option>
        </select>
      </div>
      <div class="flex items-center gap-2 text-xs text-surface-500">
        <span class="w-2.5 h-2.5 rounded-full" [ngClass]="realtime.connected() ? 'bg-emerald-500' : 'bg-amber-400'"></span>
        <span>{{ realtime.connected() ? 'Live SignalR Connected' : 'Connecting...' }}</span>
      </div>
    </div>

    <!-- KPI Row -->
    <div *ngIf="summary()" class="grid sm:grid-cols-3 gap-4 mb-6">
      <div class="card p-5 border-s-4 border-s-primary-600">
        <div class="text-xs text-surface-500 uppercase font-semibold">Now Serving</div>
        <div class="text-3xl font-extrabold text-primary-700 dark:text-primary-300 mt-1">
          {{ summary()?.currentlyServing ? '#' + summary()!.currentlyServing!.queueNumber : '—' }}
        </div>
        <div class="text-sm text-surface-600 dark:text-surface-300 mt-1 truncate">
          {{ summary()?.currentlyServing?.patientName || 'No active consultation' }}
        </div>
      </div>
      <div class="card p-5 border-s-4 border-s-amber-500">
        <div class="text-xs text-surface-500 uppercase font-semibold">Waiting in Queue</div>
        <div class="text-3xl font-extrabold text-amber-600 mt-1">{{ summary()?.waitingCount ?? 0 }}</div>
      </div>
      <div class="card p-5 border-s-4 border-s-emerald-500">
        <div class="text-xs text-surface-500 uppercase font-semibold">Completed Today</div>
        <div class="text-3xl font-extrabold text-emerald-600 mt-1">{{ summary()?.completedToday ?? 0 }}</div>
      </div>
    </div>

    <div class="grid lg:grid-cols-3 gap-6">
      <!-- Walk-In Registration Form -->
      <div class="card p-5 lg:col-span-1 h-fit">
        <h2 class="text-base font-bold text-surface-900 dark:text-white mb-4 flex items-center gap-2">
          <mat-icon class="text-primary-600">person_add</mat-icon>
          Register Walk-In Patient
        </h2>
        <form (ngSubmit)="registerWalkIn()" class="space-y-3">
          <div>
            <label class="label">Patient Full Name *</label>
            <input [(ngModel)]="walkInName" name="walkInName" class="input" required placeholder="e.g. Mohamed Ahmed">
          </div>
          <div>
            <label class="label">Phone Number</label>
            <input [(ngModel)]="walkInPhone" name="walkInPhone" class="input" placeholder="01xxxxxxxxx">
          </div>
          <div>
            <label class="label">Reason for Visit</label>
            <input [(ngModel)]="walkInReason" name="walkInReason" class="input" placeholder="Routine checkup">
          </div>
          <button type="submit" [disabled]="busy() || !selectedClinicId || !selectedDoctorId || !walkInName.trim()"
                  class="btn-primary w-full">
            <mat-icon class="!text-[18px]">add_circle</mat-icon>
            Add to Queue
          </button>
          <p *ngIf="!selectedDoctorId" class="text-xs text-amber-600">Select a specific doctor above to register a walk-in or call next.</p>
        </form>
      </div>

      <!-- Queue Table -->
      <div class="card p-5 lg:col-span-2">
        <h2 class="text-base font-bold text-surface-900 dark:text-white mb-4">Today's Queue</h2>
        <div *ngIf="!summary()?.entries?.length" class="empty-state py-12">
          <mat-icon class="icon">groups</mat-icon>
          <p>No patients checked into the queue today.</p>
        </div>

        <div *ngIf="summary()?.entries?.length" class="space-y-2.5">
          <div *ngFor="let e of summary()!.entries"
               class="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-surface-200 dark:border-surface-700"
               [ngClass]="e.status === 'InProgress' ? 'bg-primary-50/70 dark:bg-primary-950/40 border-primary-300' : 'bg-white dark:bg-surface-800'">
            <div class="flex items-center gap-3 min-w-0">
              <div class="w-11 h-11 rounded-xl flex items-center justify-center font-extrabold text-base shrink-0"
                   [ngClass]="e.status === 'InProgress' ? 'bg-primary-600 text-white' : 'bg-surface-100 dark:bg-surface-700 text-surface-800 dark:text-white'">
                #{{ e.queueNumber }}
              </div>
              <div class="min-w-0">
                <div class="font-semibold text-surface-900 dark:text-white truncate flex items-center gap-2">
                  <span>{{ e.patientName }}</span>
                  <span *ngIf="e.isWalkIn" class="badge badge-info text-[10px]">Walk-In</span>
                </div>
                <div class="text-xs text-surface-500 dark:text-surface-400">
                  Dr. {{ e.doctorName }} · Checked in {{ e.checkedInAt | date:'shortTime' }}
                </div>
              </div>
            </div>
            <div class="flex items-center gap-2 shrink-0">
              <span class="badge"
                    [ngClass]="{
                      'badge-warning': e.status === 'CheckedIn',
                      'badge-info': e.status === 'InProgress',
                      'badge-success': e.status === 'Completed'
                    }">{{ e.status }}</span>
              <button *ngIf="e.status === 'InProgress'" (click)="complete(e.appointmentId)" class="btn-secondary btn-sm !py-1 !px-2.5 text-xs">
                Complete
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class ClinicQueueComponent implements OnInit {
  private data = inject(DataService);
  private snack = inject(MatSnackBar);
  private destroyRef = inject(DestroyRef);
  realtime = inject(RealtimeService);

  clinics = signal<ClinicDto[]>([]);
  doctors = signal<DoctorDto[]>([]);
  summary = signal<ClinicQueueSummaryDto | null>(null);
  busy = signal(false);

  selectedClinicId = 0;
  selectedDoctorId = 0;
  walkInName = '';
  walkInPhone = '';
  walkInReason = '';

  ngOnInit() {
    this.realtime.connect();
    const sub = this.realtime.queueUpdated$.subscribe(evt => {
      if (evt.clinicId === this.selectedClinicId && (!this.selectedDoctorId || evt.doctorId === this.selectedDoctorId)) {
        this.summary.set(evt.summary);
      }
    });
    this.destroyRef.onDestroy(() => {
      sub.unsubscribe();
      if (this.selectedClinicId) this.realtime.leaveClinicQueue(this.selectedClinicId);
    });

    this.data.listClinics(1, 100).subscribe(res => {
      this.clinics.set(res.items ?? []);
      if (res.items?.length) {
        this.selectedClinicId = res.items[0].id;
        this.onClinicChange();
      }
    });
    this.data.listDoctors(1, 100).subscribe(res => {
      this.doctors.set(res.items ?? []);
    });
  }

  onClinicChange() {
    if (this.selectedClinicId) {
      this.realtime.joinClinicQueue(this.selectedClinicId);
      this.refresh();
    }
  }

  refresh() {
    if (!this.selectedClinicId) return;
    this.data.getClinicQueue(this.selectedClinicId, this.selectedDoctorId || undefined).subscribe({
      next: s => this.summary.set(s),
      error: () => {}
    });
  }

  registerWalkIn() {
    if (!this.selectedClinicId || !this.selectedDoctorId || !this.walkInName.trim()) return;
    this.busy.set(true);
    this.data.createWalkIn({
      clinicId: this.selectedClinicId,
      doctorId: this.selectedDoctorId,
      patientName: this.walkInName.trim(),
      patientPhone: this.walkInPhone.trim() || null,
      reasonForVisit: this.walkInReason.trim() || null
    }).subscribe({
      next: res => {
        this.snack.open(res.message || 'Walk-in added to queue.', 'OK', { duration: 3000 });
        this.walkInName = '';
        this.walkInPhone = '';
        this.walkInReason = '';
        this.busy.set(false);
        this.refresh();
      },
      error: err => {
        this.snack.open(err?.error?.message || 'Failed to register walk-in.', 'OK', { duration: 3500 });
        this.busy.set(false);
      }
    });
  }

  callNext() {
    if (!this.selectedClinicId || !this.selectedDoctorId) return;
    this.busy.set(true);
    this.data.callNextInQueue(this.selectedClinicId, this.selectedDoctorId).subscribe({
      next: res => {
        this.snack.open(res.message || 'Next patient called.', 'OK', { duration: 3000 });
        this.busy.set(false);
        this.refresh();
      },
      error: err => {
        this.snack.open(err?.error?.message || 'Queue is empty.', 'OK', { duration: 3000 });
        this.busy.set(false);
      }
    });
  }

  complete(appointmentId: number) {
    this.data.updateAppointmentStatus(appointmentId, 'Completed').subscribe({
      next: () => {
        this.snack.open('Appointment marked Completed.', 'OK', { duration: 2500 });
        this.refresh();
      }
    });
  }
}
