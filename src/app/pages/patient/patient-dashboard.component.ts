import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { TranslateModule } from '@ngx-translate/core';
import { DataService } from '../../core/services/data.service';
import { AuthService } from '../../core/services/auth.service';
import { LanguageService } from '../../core/services/language.service';
import { AppointmentDto, PatientDto } from '../../core/models';

@Component({
  selector: 'app-patient-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, MatIconModule, MatButtonModule, TranslateModule],
  template: `
    <!-- Executive Hero Banner -->
    <section class="dash-hero animate-fade-in">
      <div class="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div class="space-y-2">
          <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/12 border border-white/20 text-xs font-semibold text-teal-100 backdrop-blur-sm">
            <span class="w-2 h-2 rounded-full bg-emerald-300"></span>
            <span>{{ 'PATIENT.WELCOME' | translate }}</span>
            <span *ngIf="patient()?.medicalRecordNumber" class="opacity-80 font-mono">· {{ patient()?.medicalRecordNumber }}</span>
          </div>
          <h1 class="text-2xl sm:text-3xl font-extrabold tracking-tight">
            {{ auth.user()?.fullName || auth.user()?.firstName || ('ROLES.Patient' | translate) }}
          </h1>
          <p class="text-xs sm:text-sm text-teal-50/85 max-w-xl">
            {{ 'PATIENT.DASHBOARD_TITLE' | translate }}
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2.5">
          <a routerLink="/patient/book"
             class="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white text-[#0A4D68] font-extrabold text-sm shadow-lg hover:bg-teal-50 active:scale-[0.98] transition-all flex-1 sm:flex-initial">
            <mat-icon class="!text-[20px] !w-5 !h-5">add_circle</mat-icon>
            <span>{{ 'PATIENT.QUICK_BOOK' | translate }}</span>
          </a>
          <a routerLink="/doctors"
             class="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white/12 border border-white/25 text-white font-bold text-sm hover:bg-white/20 backdrop-blur-sm transition-all flex-1 sm:flex-initial">
            <mat-icon class="!text-[18px]">stethoscope</mat-icon>
            <span>{{ 'NAV.DOCTORS' | translate }}</span>
          </a>
        </div>
      </div>
    </section>

    <!-- Bento KPI Grid -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4 mb-6">
      <a routerLink="/patient/appointments" class="kpi-card group">
        <div class="kpi-top">
          <span class="kpi-label">{{ 'PATIENT.UPCOMING' | translate }}</span>
          <div class="kpi-icon-brand group-hover:scale-105 transition-transform">
            <mat-icon class="!text-[20px]">event_available</mat-icon>
          </div>
        </div>
        <div class="kpi-value">{{ upcoming().length }}</div>
        <div class="kpi-meta text-[#0D9488] dark:text-teal-400">
          <span>{{ 'COMMON.VIEW_ALL' | translate }}</span>
          <mat-icon class="!text-[14px] !w-3.5 !h-3.5 rtl-flip">arrow_forward</mat-icon>
        </div>
      </a>

      <a routerLink="/patient/appointments" class="kpi-card group">
        <div class="kpi-top">
          <span class="kpi-label">{{ 'PATIENT.PAST' | translate }}</span>
          <div class="kpi-icon-emerald group-hover:scale-105 transition-transform">
            <mat-icon class="!text-[20px]">task_alt</mat-icon>
          </div>
        </div>
        <div class="kpi-value">{{ completed().length }}</div>
        <div class="kpi-meta">{{ 'STATUS.Completed' | translate }}</div>
      </a>

      <a routerLink="/patient/medical-records" class="kpi-card group">
        <div class="kpi-top">
          <span class="kpi-label">{{ 'NAV.MY_PRESCRIPTIONS' | translate }}</span>
          <div class="kpi-icon-teal group-hover:scale-105 transition-transform">
            <mat-icon class="!text-[20px]">receipt_long</mat-icon>
          </div>
        </div>
        <div class="kpi-value">{{ recordsCount() }}</div>
        <div class="kpi-meta text-[#0D9488] dark:text-teal-400">
          <span>{{ 'NAV.MEDICAL_RECORDS' | translate }}</span>
          <mat-icon class="!text-[14px] !w-3.5 !h-3.5 rtl-flip">arrow_forward</mat-icon>
        </div>
      </a>

      <a routerLink="/patient/profile" class="kpi-card group">
        <div class="kpi-top">
          <span class="kpi-label">{{ 'PATIENT.MEDICAL_RECORD_NUMBER' | translate }}</span>
          <div class="kpi-icon-brand group-hover:scale-105 transition-transform">
            <mat-icon class="!text-[20px]">badge</mat-icon>
          </div>
        </div>
        <div class="text-base sm:text-lg font-extrabold text-surface-900 dark:text-white font-mono truncate">
          {{ patient()?.medicalRecordNumber || '—' }}
        </div>
        <div class="kpi-meta">{{ 'NAV.PROFILE' | translate }}</div>
      </a>
    </div>

    <!-- Main Bento Content: Upcoming Grid (8 cols) + Quick Actions (4 cols) -->
    <div class="grid lg:grid-cols-12 gap-5">
      <!-- Upcoming Appointments -->
      <div class="lg:col-span-8 section-card">
        <div class="section-header">
          <h2 class="section-title">
            <span class="w-8 h-8 rounded-lg bg-[#eef9fa] dark:bg-teal-950/60 text-[#0A4D68] dark:text-teal-300 flex items-center justify-center">
              <mat-icon class="!text-[18px]">calendar_month</mat-icon>
            </span>
            <span>{{ 'PATIENT.UPCOMING' | translate }}</span>
          </h2>
          <a routerLink="/patient/appointments"
             class="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-[#0D9488] dark:text-teal-300 hover:text-[#0A4D68] transition-colors">
            <span>{{ 'COMMON.VIEW_ALL' | translate }}</span>
            <mat-icon class="!text-[16px] !w-4 !h-4 rtl-flip">arrow_forward</mat-icon>
          </a>
        </div>

        <div class="p-4 sm:p-5">
          <!-- Empty State -->
          <div *ngIf="upcoming().length === 0" class="empty-state !py-10">
            <div class="w-14 h-14 rounded-2xl bg-[#eef9fa] dark:bg-teal-950/50 text-[#0D9488] flex items-center justify-center mb-3">
              <mat-icon class="!text-3xl">event_busy</mat-icon>
            </div>
            <p class="text-sm font-semibold text-surface-600 dark:text-surface-300 mb-4">{{ 'PATIENT.NO_UPCOMING' | translate }}</p>
            <a routerLink="/patient/book" class="btn-primary btn-sm">
              <mat-icon class="!text-[18px]">add</mat-icon>
              <span>{{ 'PATIENT.BOOK_NOW' | translate }}</span>
            </a>
          </div>

          <!-- 2-Column Modern Appointment Cards -->
          <div *ngIf="upcoming().length > 0" class="grid sm:grid-cols-2 gap-3.5">
            <a *ngFor="let a of upcoming().slice(0, 6)"
               routerLink="/patient/appointments"
               class="group rounded-2xl border border-surface-200/80 dark:border-surface-800 bg-surface-50/50 dark:bg-surface-800/40 p-4 hover:bg-white dark:hover:bg-surface-800 hover:border-[#0D9488]/45 hover:shadow-soft-md transition-all flex flex-col justify-between gap-3">
              <div class="flex items-start justify-between gap-2">
                <div class="flex items-center gap-2.5 min-w-0">
                  <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0A4D68] to-[#0D9488] text-white flex items-center justify-center font-bold text-xs shrink-0">
                    {{ initials(a.doctorName) }}
                  </div>
                  <div class="min-w-0">
                    <div class="font-bold text-sm text-surface-900 dark:text-white truncate group-hover:text-[#0A4D68] dark:group-hover:text-teal-300 transition-colors">
                      {{ a.doctorName }}
                    </div>
                    <div class="text-[11px] text-surface-500 dark:text-surface-400 truncate">{{ a.doctorSpecialty }}</div>
                  </div>
                </div>
                <span class="badge shrink-0" [ngClass]="statusBadge(a.status)">{{ ('STATUS.' + a.status) | translate }}</span>
              </div>

              <div class="flex items-center justify-between gap-2 pt-2.5 border-t border-surface-200/60 dark:border-surface-700/60 text-xs text-surface-600 dark:text-surface-300">
                <span class="inline-flex items-center gap-1 font-semibold text-[#0A4D68] dark:text-teal-300">
                  <mat-icon class="!text-[15px] !w-4 !h-4">schedule</mat-icon>
                  {{ formatDateShort(a.scheduledStart) }} · {{ formatTime(a.scheduledStart) }}
                </span>
                <span class="inline-flex items-center gap-1 truncate text-surface-500 dark:text-surface-400">
                  <mat-icon class="!text-[14px] !w-3.5 !h-3.5">local_hospital</mat-icon>
                  <span class="truncate max-w-[110px]">{{ a.clinicName }}</span>
                </span>
              </div>
            </a>
          </div>
        </div>
      </div>

      <!-- Quick Access Panel -->
      <div class="lg:col-span-4 section-card h-fit">
        <div class="section-header">
          <h2 class="section-title">
            <span class="w-8 h-8 rounded-lg bg-[#eef9fa] dark:bg-teal-950/60 text-[#0D9488] flex items-center justify-center">
              <mat-icon class="!text-[18px]">bolt</mat-icon>
            </span>
            <span>{{ isAr() ? 'وصول سريع' : 'Quick Actions' }}</span>
          </h2>
        </div>
        <div class="p-4 space-y-2.5">
          <a routerLink="/patient/book" class="quick-tile">
            <div class="kpi-icon-brand"><mat-icon class="!text-[20px]">add_circle_outline</mat-icon></div>
            <div class="flex-1 min-w-0">
              <div class="font-bold text-sm text-surface-900 dark:text-white">{{ 'PATIENT.QUICK_BOOK' | translate }}</div>
              <div class="text-[11px] text-surface-500 truncate">{{ isAr() ? 'احجز مع طبيبك في أقل من دقيقة' : 'Book your next visit in seconds' }}</div>
            </div>
            <mat-icon class="text-surface-400 !text-[18px] rtl-flip">chevron_right</mat-icon>
          </a>

          <a routerLink="/patient/medical-records" class="quick-tile">
            <div class="kpi-icon-teal"><mat-icon class="!text-[20px]">description</mat-icon></div>
            <div class="flex-1 min-w-0">
              <div class="font-bold text-sm text-surface-900 dark:text-white">{{ 'NAV.MY_PRESCRIPTIONS' | translate }}</div>
              <div class="text-[11px] text-surface-500 truncate">{{ isAr() ? 'استعرض الروشتات والتشخيصات السابقة' : 'View prescriptions & diagnoses' }}</div>
            </div>
            <mat-icon class="text-surface-400 !text-[18px] rtl-flip">chevron_right</mat-icon>
          </a>

          <a routerLink="/doctors" class="quick-tile">
            <div class="kpi-icon-emerald"><mat-icon class="!text-[20px]">stethoscope</mat-icon></div>
            <div class="flex-1 min-w-0">
              <div class="font-bold text-sm text-surface-900 dark:text-white">{{ 'NAV.DOCTORS' | translate }}</div>
              <div class="text-[11px] text-surface-500 truncate">{{ isAr() ? 'تصفح الأطباء والعيادات القريبة' : 'Browse doctors & nearby clinics' }}</div>
            </div>
            <mat-icon class="text-surface-400 !text-[18px] rtl-flip">chevron_right</mat-icon>
          </a>

          <a routerLink="/patient/profile" class="quick-tile">
            <div class="kpi-icon-brand"><mat-icon class="!text-[20px]">person_outline</mat-icon></div>
            <div class="flex-1 min-w-0">
              <div class="font-bold text-sm text-surface-900 dark:text-white">{{ 'NAV.PROFILE' | translate }}</div>
              <div class="text-[11px] text-surface-500 truncate">{{ isAr() ? 'بياناتك الصحية وفصيلة الدم' : 'Manage personal & health info' }}</div>
            </div>
            <mat-icon class="text-surface-400 !text-[18px] rtl-flip">chevron_right</mat-icon>
          </a>
        </div>
      </div>
    </div>
  `
})
export class PatientDashboardComponent implements OnInit {
  private data = inject(DataService);
  private lang = inject(LanguageService);
  auth = inject(AuthService);

  patient = signal<PatientDto | null>(null);
  appointments = signal<AppointmentDto[]>([]);
  recordsCount = signal(0);

  isAr = computed(() => this.lang.currentLang() === 'ar');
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

  initials(name: string): string {
    return (name || '?').split(' ').filter(Boolean).map(x => x[0]).join('').slice(0, 2).toUpperCase();
  }

  statusBadge(status: string) {
    switch (status) {
      case 'Pending': return 'badge-warning';
      case 'Confirmed': case 'CheckedIn': return 'badge-info';
      case 'Completed': return 'badge-success';
      case 'Cancelled': case 'NoShow': return 'badge-danger';
      default: return 'badge-muted';
    }
  }

  formatDateShort(iso: string) {
    return new Date(iso).toLocaleDateString(this.isAr() ? 'ar-EG' : 'en-US', { day: 'numeric', month: 'short' });
  }

  formatTime(iso: string) {
    return new Date(iso).toLocaleTimeString(this.isAr() ? 'ar-EG' : 'en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
  }
}
