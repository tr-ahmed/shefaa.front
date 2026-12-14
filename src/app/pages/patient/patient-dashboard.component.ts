import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { TranslateModule } from '@ngx-translate/core';
import { DataService } from '../../core/services/data.service';
import { AuthService } from '../../core/services/auth.service';
import { AppointmentDto, PatientDto } from '../../core/models';

@Component({
  selector: 'app-patient-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, MatIconModule, MatButtonModule, TranslateModule],
  template: `
    <!-- Mobile-First Welcome Banner -->
    <div class="rounded-2xl bg-gradient-to-r from-[#0A4D68] via-[#0B667A] to-[#0D9488] text-white p-5 sm:p-6 mb-5 sm:mb-6 shadow-soft-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <div class="text-xs text-teal-100/90 font-semibold mb-1">{{ 'PATIENT.WELCOME' | translate }}</div>
        <h1 class="text-xl sm:text-2xl font-extrabold tracking-tight">{{ auth.user()?.firstName || ('ROLES.Patient' | translate) }}</h1>
        <p class="text-xs sm:text-sm text-teal-50/85 mt-1">{{ 'PATIENT.DASHBOARD_TITLE' | translate }}</p>
      </div>
      <a routerLink="/patient/book" class="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white text-[#0A4D68] font-extrabold text-sm shadow-md hover:bg-teal-50 active:scale-[0.98] transition-all w-full sm:w-auto">
        <mat-icon class="!text-lg !w-[18px] !h-[18px]">add_circle</mat-icon>
        <span>{{ 'PATIENT.QUICK_BOOK' | translate }}</span>
      </a>
    </div>

    <!-- Compact 2x2 Mobile / 4-col Desktop Stats Grid -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-5 sm:mb-6">
      <div class="stat-card card-hover">
        <div class="stat-icon bg-primary-50 text-primary-600 dark:bg-primary-900/40 dark:text-primary-400">
          <mat-icon>event</mat-icon>
        </div>
        <div>
          <div class="stat-value">{{ upcoming().length }}</div>
          <div class="stat-label">{{ 'PATIENT.UPCOMING' | translate }}</div>
        </div>
      </div>
      <div class="stat-card card-hover">
        <div class="stat-icon bg-emerald-50 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-400">
          <mat-icon>check_circle</mat-icon>
        </div>
        <div>
          <div class="stat-value">{{ completed().length }}</div>
          <div class="stat-label">{{ 'PATIENT.PAST' | translate }}</div>
        </div>
      </div>
      <div class="stat-card card-hover">
        <div class="stat-icon bg-amber-50 text-amber-600 dark:bg-amber-900/40 dark:text-amber-400">
          <mat-icon>receipt_long</mat-icon>
        </div>
        <div>
          <div class="stat-value">{{ recordsCount() }}</div>
          <div class="stat-label">{{ 'NAV.MY_PRESCRIPTIONS' | translate }}</div>
        </div>
      </div>
      <div class="stat-card card-hover">
        <div class="stat-icon bg-blue-50 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400">
          <mat-icon>badge</mat-icon>
        </div>
        <div>
          <div class="text-sm font-bold text-surface-800 dark:text-surface-200 truncate">{{ patient()?.medicalRecordNumber || '—' }}</div>
          <div class="stat-label">{{ 'PATIENT.MEDICAL_RECORD_NUMBER' | translate }}</div>
        </div>
      </div>
    </div>

    <!-- Upcoming Appointments -->
    <div class="card p-4 sm:p-6">
      <div class="flex items-center justify-between mb-4 sm:mb-5">
        <h2 class="text-base sm:text-lg font-bold text-surface-900 dark:text-surface-50">{{ 'PATIENT.UPCOMING' | translate }}</h2>
        <a routerLink="/patient/appointments"
           class="inline-flex items-center gap-0.5 text-xs sm:text-sm font-bold text-[#0D9488] dark:text-teal-300 hover:text-[#0A4D68] transition-colors">
          <span>{{ 'COMMON.VIEW_ALL' | translate }}</span>
          <mat-icon class="!text-[16px] !w-4 !h-4 rtl:rotate-180">arrow_forward</mat-icon>
        </a>
      </div>

      <!-- Empty State -->
      <div *ngIf="upcoming().length === 0" class="empty-state py-12">
        <div class="w-16 h-16 rounded-2xl bg-surface-100 dark:bg-surface-700 flex items-center justify-center mb-4">
          <mat-icon class="!w-8 !h-8 text-surface-400 dark:text-surface-500">event_busy</mat-icon>
        </div>
        <p class="text-surface-500 dark:text-surface-400 mb-4">{{ 'PATIENT.NO_UPCOMING' | translate }}</p>
        <a routerLink="/patient/book" class="btn-primary">
          <mat-icon>add</mat-icon>
          {{ 'PATIENT.BOOK_NOW' | translate }}
        </a>
      </div>

      <!-- Appointments List (Compact Mobile Cards) -->
      <div *ngIf="upcoming().length > 0" class="space-y-3">
        <div *ngFor="let a of upcoming().slice(0, 5)"
             class="card-interactive p-3.5 sm:p-4 !bg-surface-50/60 dark:!bg-surface-800/60">
          <div class="flex items-start sm:items-center gap-3 sm:gap-4">
            <!-- Date Pill -->
            <div class="w-13 h-13 sm:w-16 sm:h-16 px-2.5 py-2 rounded-2xl bg-teal-50 dark:bg-teal-950/60 text-[#0A4D68] dark:text-teal-300 border border-teal-100 dark:border-teal-900 flex flex-col items-center justify-center font-bold shrink-0">
              <span class="text-[10px] uppercase tracking-wider">{{ formatMonth(a.scheduledStart) }}</span>
              <span class="text-lg sm:text-xl leading-none mt-0.5">{{ formatDay(a.scheduledStart) }}</span>
            </div>

            <!-- Info -->
            <div class="flex-1 min-w-0">
              <div class="flex items-center gap-1.5 sm:gap-2 mb-1 flex-wrap">
                <span class="font-bold text-sm sm:text-base text-surface-900 dark:text-surface-50 truncate">{{ a.doctorName }}</span>
                <span class="badge badge-info !text-[10px] sm:!text-xs">{{ a.doctorSpecialty }}</span>
              </div>
              <div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-surface-500 dark:text-surface-400">
                <span class="flex items-center gap-1">
                  <mat-icon class="!text-[14px] !w-3.5 !h-3.5 text-[#0D9488]">schedule</mat-icon>
                  {{ formatTime(a.scheduledStart) }}
                </span>
                <span class="flex items-center gap-1 truncate">
                  <mat-icon class="!text-[14px] !w-3.5 !h-3.5 text-[#0D9488]">place</mat-icon>
                  <span class="truncate">{{ a.clinicName }}</span>
                </span>
              </div>
            </div>

            <!-- Status & Action -->
            <div class="flex items-center gap-3">
              <span class="badge" [ngClass]="statusBadge(a.status)">{{ ('STATUS.' + a.status) | translate }}</span>
              <a [routerLink]="['/patient/appointments']" class="btn-secondary btn-sm">
                <mat-icon class="!text-[16px]">visibility</mat-icon>
                {{ 'DOCTORS.VIEW_PROFILE' | translate }}
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class PatientDashboardComponent implements OnInit {
  private data = inject(DataService);
  auth = inject(AuthService);

  patient = signal<PatientDto | null>(null);
  appointments = signal<AppointmentDto[]>([]);
  recordsCount = signal(0);

  upcoming = computed(() => this.appointments().filter(a => new Date(a.scheduledStart) >= new Date() && a.status !== 'Cancelled' && a.status !== 'NoShow'));
  completed = computed(() => this.appointments().filter(a => a.status === 'Completed'));

  ngOnInit() {
    this.data.getPatientMe().subscribe(p => {
      this.patient.set(p);
      this.data.getMedicalRecords(p.id).subscribe(rs => this.recordsCount.set(rs.length));
    });
    this.data.listAppointments(1, 100).subscribe(r => {
      this.appointments.set(r.items ?? []);
    });
  }

  statusBadge(status: string) {
    switch (status) {
      case 'Pending': return 'badge-warning';
      case 'Confirmed': case 'CheckedIn': return 'badge-info';
      case 'Completed': return 'badge-success';
      case 'Cancelled': case 'NoShow': return 'badge-danger';
      case 'InProgress': return 'badge-info';
      case 'Rescheduled': return 'badge-muted';
      default: return 'badge-muted';
    }
  }

  formatMonth(iso: string) {
    return new Date(iso).toLocaleString('en-US', { month: 'short' });
  }
  formatDay(iso: string) {
    return new Date(iso).getDate();
  }
  formatTime(iso: string) {
    return new Date(iso).toLocaleString('en-US', { hour: '2-digit', minute: '2-digit' });
  }
}
