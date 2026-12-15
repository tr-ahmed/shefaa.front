import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { TranslateModule } from '@ngx-translate/core';
import { DataService } from '../../core/services/data.service';
import { AuthService } from '../../core/services/auth.service';
import { LanguageService } from '../../core/services/language.service';
import { AppointmentDto, DoctorDto } from '../../core/models';

@Component({
  selector: 'app-doctor-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, MatIconModule, MatButtonModule, TranslateModule],
  template: `
    <!-- Executive Doctor Hero Banner -->
    <section class="dash-hero animate-fade-in">
      <div class="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div class="space-y-2">
          <div class="inline-flex flex-wrap items-center gap-2">
            <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/12 border border-white/20 text-xs font-semibold text-teal-100 backdrop-blur-sm">
              <span class="w-2 h-2 rounded-full bg-emerald-300"></span>
              <span>{{ 'DOCTOR_PORTAL.DASHBOARD_TITLE' | translate }}</span>
            </span>
            <span *ngIf="doctor()?.specialtyName"
                  class="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-white">
              <mat-icon class="!text-[14px] !w-3.5 !h-3.5">medical_services</mat-icon>
              <span>{{ isAr() ? (doctor()?.specialtyNameAr || doctor()?.specialtyName) : doctor()?.specialtyName }}</span>
            </span>
          </div>
          <h1 class="text-2xl sm:text-3xl font-extrabold tracking-tight">
            {{ auth.user()?.fullName }}
          </h1>
          <div *ngIf="doctor()?.clinics?.length" class="flex flex-wrap items-center gap-2 pt-0.5">
            <span *ngFor="let c of doctor()!.clinics"
                  class="inline-flex items-center gap-1 text-xs text-teal-50/90 bg-white/10 px-2.5 py-1 rounded-lg">
              <mat-icon class="!text-[14px] !w-3.5 !h-3.5 text-teal-200">local_hospital</mat-icon>
              <span>{{ isAr() ? (c.nameAr || c.name) : c.name }}</span>
            </span>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2.5">
          <a routerLink="/doctor/queue"
             class="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white text-[#0A4D68] font-extrabold text-sm shadow-lg hover:bg-teal-50 active:scale-[0.98] transition-all flex-1 sm:flex-initial">
            <mat-icon class="!text-[19px]">groups</mat-icon>
            <span>{{ 'NAV.QUEUE' | translate }}</span>
          </a>
          <a routerLink="/doctor/appointments"
             class="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white/12 border border-white/25 text-white font-bold text-sm hover:bg-white/20 backdrop-blur-sm transition-all flex-1 sm:flex-initial">
            <mat-icon class="!text-[18px]">calendar_today</mat-icon>
            <span>{{ 'NAV.APPOINTMENTS' | translate }}</span>
          </a>
        </div>
      </div>
    </section>

    <!-- Profile Error Banner -->
    <div *ngIf="profileError()" class="error-box mb-6 flex items-start gap-3 p-5">
      <mat-icon class="mt-0.5">error_outline</mat-icon>
      <div>
        <h3 class="font-semibold mb-1">{{ 'DOCTOR_PORTAL.PROFILE_NOT_FOUND' | translate }}</h3>
        <p class="text-sm opacity-90">{{ 'DOCTOR_PORTAL.PROFILE_NOT_FOUND_HINT' | translate }}</p>
      </div>
    </div>

    <!-- Bento KPI Grid -->
    <div *ngIf="!profileError()" class="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4 mb-6">
      <a routerLink="/doctor/appointments" class="kpi-card group">
        <div class="kpi-top">
          <span class="kpi-label">{{ 'DOCTOR_PORTAL.TODAY_APPOINTMENTS' | translate }}</span>
          <div class="kpi-icon-brand group-hover:scale-105 transition-transform">
            <mat-icon class="!text-[20px]">today</mat-icon>
          </div>
        </div>
        <div class="kpi-value">{{ todayCount() }}</div>
        <div class="kpi-meta text-[#0D9488] dark:text-teal-400">
          <span>{{ isAr() ? 'مواعيد اليوم' : 'Scheduled today' }}</span>
        </div>
      </a>

      <a routerLink="/doctor/appointments" class="kpi-card group">
        <div class="kpi-top">
          <span class="kpi-label">{{ 'DOCTOR_PORTAL.UPCOMING_APPOINTMENTS' | translate }}</span>
          <div class="kpi-icon-teal group-hover:scale-105 transition-transform">
            <mat-icon class="!text-[20px]">event_upcoming</mat-icon>
          </div>
        </div>
        <div class="kpi-value">{{ upcoming().length }}</div>
        <div class="kpi-meta">{{ 'STATUS.Confirmed' | translate }} · {{ 'STATUS.Pending' | translate }}</div>
      </a>

      <a routerLink="/doctor/records" class="kpi-card group">
        <div class="kpi-top">
          <span class="kpi-label">{{ 'STATUS.Completed' | translate }}</span>
          <div class="kpi-icon-emerald group-hover:scale-105 transition-transform">
            <mat-icon class="!text-[20px]">task_alt</mat-icon>
          </div>
        </div>
        <div class="kpi-value">{{ completedCount() }}</div>
        <div class="kpi-meta">{{ 'NAV.PATIENT_RECORDS' | translate }}</div>
      </a>

      <div class="kpi-card">
        <div class="kpi-top">
          <span class="kpi-label">{{ 'COMMON.RATING' | translate }}</span>
          <div class="kpi-icon-amber">
            <mat-icon class="!text-[20px]">star</mat-icon>
          </div>
        </div>
        <div class="kpi-value">{{ doctor()?.rating ? (doctor()!.rating! | number:'1.1-1') : '—' }}</div>
        <div class="kpi-meta">{{ doctor()?.totalReviews || 0 }} {{ 'NAV.REVIEWS' | translate }}</div>
      </div>
    </div>

    <!-- Main Bento Grid: Today's Schedule (8 cols) + Quick Actions (4 cols) -->
    <div *ngIf="!profileError()" class="grid lg:grid-cols-12 gap-5 animate-fade-in">
      <!-- Today's Appointments -->
      <div class="lg:col-span-8 section-card">
        <div class="section-header">
          <h2 class="section-title">
            <span class="w-8 h-8 rounded-lg bg-[#eef9fa] dark:bg-teal-950/60 text-[#0A4D68] dark:text-teal-300 flex items-center justify-center">
              <mat-icon class="!text-[18px]">timeline</mat-icon>
            </span>
            <span>{{ 'DOCTOR_PORTAL.TODAY_APPOINTMENTS' | translate }}</span>
          </h2>
          <a routerLink="/doctor/appointments"
             class="inline-flex items-center gap-1 text-xs sm:text-sm text-[#0D9488] dark:text-teal-300 font-bold hover:text-[#0A4D68] transition-colors">
            <span>{{ 'COMMON.VIEW_ALL' | translate }}</span>
            <mat-icon class="!text-base !w-4 !h-4 rtl-flip">arrow_forward</mat-icon>
          </a>
        </div>

        <div class="p-4 sm:p-5">
          <!-- Loading -->
          <div *ngIf="loading()" class="grid sm:grid-cols-2 gap-3">
            <div *ngFor="let i of [1,2,3,4]" class="p-4 rounded-xl border border-surface-100 dark:border-surface-800 space-y-2.5">
              <div class="skeleton h-4 w-2/3 rounded"></div>
              <div class="skeleton h-3 w-1/2 rounded"></div>
              <div class="skeleton h-3 w-full rounded"></div>
            </div>
          </div>

          <!-- Empty -->
          <div *ngIf="!loading() && displayAppointments().length === 0" class="empty-state !py-10">
            <div class="w-14 h-14 rounded-2xl bg-[#eef9fa] dark:bg-teal-950/50 text-[#0D9488] flex items-center justify-center mb-3">
              <mat-icon class="!text-3xl">event_available</mat-icon>
            </div>
            <p class="text-sm font-semibold text-surface-500">{{ 'COMMON.NO_DATA' | translate }}</p>
          </div>

          <!-- 2-Column Appointment Cards -->
          <div *ngIf="!loading() && displayAppointments().length > 0" class="grid sm:grid-cols-2 gap-3.5">
            <a *ngFor="let a of displayAppointments().slice(0, 6)"
               routerLink="/doctor/appointments"
               class="group rounded-2xl border border-surface-200/80 dark:border-surface-800 bg-surface-50/50 dark:bg-surface-800/40 p-4 hover:bg-white dark:hover:bg-surface-800 hover:border-[#0D9488]/45 hover:shadow-soft-md transition-all flex flex-col justify-between gap-3">
              <div class="flex items-start justify-between gap-2">
                <div class="flex items-center gap-2.5 min-w-0">
                  <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0A4D68] to-[#0D9488] text-white flex items-center justify-center text-xs font-bold shrink-0">
                    {{ initials(a.patientName) }}
                  </div>
                  <div class="min-w-0">
                    <div class="font-bold text-sm text-surface-900 dark:text-white truncate">{{ a.patientName }}</div>
                    <div class="text-[11px] text-surface-500 dark:text-surface-400 truncate">{{ a.reasonForVisit || a.clinicName }}</div>
                  </div>
                </div>
                <span class="badge shrink-0" [ngClass]="badge(a.status)">{{ ('STATUS.' + a.status) | translate }}</span>
              </div>

              <div class="flex items-center justify-between gap-2 pt-2.5 border-t border-surface-200/60 dark:border-surface-700/60 text-xs">
                <span class="inline-flex items-center gap-1 font-bold text-[#0A4D68] dark:text-teal-300">
                  <mat-icon class="!text-[15px] !w-4 !h-4">schedule</mat-icon>
                  {{ formatTime(a.scheduledStart) }}
                </span>
                <span class="text-surface-500 dark:text-surface-400 truncate max-w-[130px]">{{ a.clinicName }}</span>
              </div>
            </a>
          </div>
        </div>
      </div>

      <!-- Doctor Quick Links -->
      <div class="lg:col-span-4 section-card h-fit">
        <div class="section-header">
          <h2 class="section-title">
            <span class="w-8 h-8 rounded-lg bg-[#eef9fa] dark:bg-teal-950/60 text-[#0D9488] flex items-center justify-center">
              <mat-icon class="!text-[18px]">bolt</mat-icon>
            </span>
            <span>{{ isAr() ? 'إدارة العيادة السريعة' : 'Quick Actions' }}</span>
          </h2>
        </div>
        <div class="p-4 space-y-2.5">
          <a routerLink="/doctor/queue" class="quick-tile">
            <div class="kpi-icon-brand"><mat-icon class="!text-[20px]">groups</mat-icon></div>
            <div class="flex-1 min-w-0">
              <div class="font-bold text-sm text-surface-900 dark:text-white">{{ 'NAV.QUEUE' | translate }}</div>
              <div class="text-[11px] text-surface-500 truncate">{{ isAr() ? 'نداء المريض التالي وإدارة الدور' : 'Call next patient & manage queue' }}</div>
            </div>
            <mat-icon class="text-surface-400 !text-[18px] rtl-flip">chevron_right</mat-icon>
          </a>

          <a routerLink="/doctor/patients" class="quick-tile">
            <div class="kpi-icon-teal"><mat-icon class="!text-[20px]">people_outline</mat-icon></div>
            <div class="flex-1 min-w-0">
              <div class="font-bold text-sm text-surface-900 dark:text-white">{{ 'NAV.MY_PATIENTS' | translate }}</div>
              <div class="text-[11px] text-surface-500 truncate">{{ isAr() ? 'ملفات المرضى وتاريخ الزيارات' : 'Patient profiles & visit history' }}</div>
            </div>
            <mat-icon class="text-surface-400 !text-[18px] rtl-flip">chevron_right</mat-icon>
          </a>

          <a routerLink="/doctor/schedule" class="quick-tile">
            <div class="kpi-icon-emerald"><mat-icon class="!text-[20px]">schedule</mat-icon></div>
            <div class="flex-1 min-w-0">
              <div class="font-bold text-sm text-surface-900 dark:text-white">{{ 'NAV.SCHEDULE' | translate }}</div>
              <div class="text-[11px] text-surface-500 truncate">{{ isAr() ? 'ضبط مواعيد العمل الأسبوعية' : 'Configure weekly working hours' }}</div>
            </div>
            <mat-icon class="text-surface-400 !text-[18px] rtl-flip">chevron_right</mat-icon>
          </a>

          <a routerLink="/doctor/records" class="quick-tile">
            <div class="kpi-icon-brand"><mat-icon class="!text-[20px]">folder_open</mat-icon></div>
            <div class="flex-1 min-w-0">
              <div class="font-bold text-sm text-surface-900 dark:text-white">{{ 'NAV.PATIENT_RECORDS' | translate }}</div>
              <div class="text-[11px] text-surface-500 truncate">{{ isAr() ? 'السجلات الطبية والروشتات الصادرة' : 'Medical records & prescriptions' }}</div>
            </div>
            <mat-icon class="text-surface-400 !text-[18px] rtl-flip">chevron_right</mat-icon>
          </a>
        </div>
      </div>
    </div>
  `
})
export class DoctorDashboardComponent implements OnInit {
  private data = inject(DataService);
  private lang = inject(LanguageService);
  auth = inject(AuthService);

  doctor = signal<DoctorDto | null>(null);
  appointments = signal<AppointmentDto[]>([]);
  loading = signal(true);
  profileError = signal(false);

  isAr = computed(() => this.lang.currentLang() === 'ar');

  todayAppointments = computed(() => {
    const today = new Date().toISOString().slice(0, 10);
    return this.appointments().filter(a => a.scheduledStart.startsWith(today));
  });
  upcoming = computed(() => this.appointments().filter(a => new Date(a.scheduledStart) >= new Date() && a.status !== 'Cancelled' && a.status !== 'NoShow'));
  displayAppointments = computed(() => this.todayAppointments().length > 0 ? this.todayAppointments() : this.upcoming());
  todayCount = computed(() => this.todayAppointments().length);
  completedCount = computed(() => this.appointments().filter(a => a.status === 'Completed').length);

  ngOnInit() {
    this.data.getDoctorMe().subscribe({
      next: d => {
        this.doctor.set(d);
        this.data.listAppointments(1, 100).subscribe({
          next: r => { this.appointments.set(r.items || []); this.loading.set(false); },
          error: () => this.loading.set(false)
        });
      },
      error: () => {
        this.profileError.set(true);
        this.loading.set(false);
      }
    });
  }

  initials(name: string) {
    return (name || '?').split(' ').filter(Boolean).map(x => x[0]).join('').slice(0, 2).toUpperCase();
  }

  badge(s: string) {
    switch (s) {
      case 'Pending': return 'badge-warning';
      case 'Confirmed': case 'CheckedIn': case 'InProgress': return 'badge-info';
      case 'Completed': return 'badge-success';
      case 'Cancelled': case 'NoShow': return 'badge-danger';
      default: return 'badge-muted';
    }
  }

  formatTime(iso: string) {
    return new Date(iso).toLocaleTimeString(this.isAr() ? 'ar-EG' : 'en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
  }
}
