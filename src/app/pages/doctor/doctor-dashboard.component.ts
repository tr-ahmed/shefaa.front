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
    <div class="space-y-6 pb-4 animate-fade-in">

      <!-- ══════════════ 1. Airy Editorial Greeting Header ══════════════ -->
      <header class="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pt-1">
        <div>
          <div class="flex flex-wrap items-center gap-2 text-xs font-semibold text-surface-500 dark:text-surface-400 mb-1.5">
            <span>{{ todayLabel() }}</span>
            <span *ngIf="doctor()?.specialtyName" class="text-surface-300 dark:text-surface-600">•</span>
            <span *ngIf="doctor()?.specialtyName"
                  class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#eef9fa] dark:bg-[#0B1F2E]/60 text-[#0A4D68] dark:text-emerald-300 font-bold text-[11px]">
              <mat-icon class="!text-[13px] !w-3.5 !h-3.5 text-[#0D9488]">medical_services</mat-icon>
              <span>{{ isAr() ? (doctor()?.specialtyNameAr || doctor()?.specialtyName) : doctor()?.specialtyName }}</span>
            </span>
          </div>
          <h1 class="text-2xl sm:text-3xl font-black text-surface-900 dark:text-white tracking-tight">
            {{ greetingText() }}، <span class="text-[#0D9488] dark:text-emerald-400">{{ auth.user()?.fullName }}</span>
          </h1>
          <div *ngIf="doctor()?.clinics?.length" class="flex flex-wrap items-center gap-2 mt-2">
            <span *ngFor="let c of doctor()!.clinics"
                  class="inline-flex items-center gap-1 text-[11px] font-semibold text-surface-600 dark:text-surface-300 bg-white dark:bg-surface-900 border border-surface-200/80 dark:border-surface-800 px-2.5 py-1 rounded-full">
              <mat-icon class="!text-[13px] !w-3.5 !h-3.5 text-[#0D9488]">local_hospital</mat-icon>
              <span>{{ isAr() ? (c.nameAr || c.name) : c.name }}</span>
            </span>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2.5">
          <a routerLink="/doctor/schedule"
             class="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full border border-surface-200 dark:border-surface-700 bg-white dark:bg-surface-900 text-surface-700 dark:text-surface-200 text-xs sm:text-sm font-bold hover:border-[#0D9488] hover:text-[#0A4D68] dark:hover:text-emerald-300 transition-all">
            <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">schedule</mat-icon>
            <span>{{ 'NAV.SCHEDULE' | translate }}</span>
          </a>
          <a routerLink="/doctor/queue"
             class="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#0A4D68] to-[#0D9488] hover:from-[#083C52] hover:to-[#0F766E] text-white text-xs sm:text-sm font-bold shadow-[0_8px_20px_-6px_rgba(13,148,136,0.45)] active:scale-[0.98] transition-all">
            <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">groups</mat-icon>
            <span>{{ 'NAV.QUEUE' | translate }}</span>
          </a>
        </div>
      </header>

      <!-- Profile Error Banner -->
      <div *ngIf="profileError()" class="error-box flex items-start gap-3 p-5">
        <mat-icon class="mt-0.5">error_outline</mat-icon>
        <div>
          <h3 class="font-semibold mb-1">{{ 'DOCTOR_PORTAL.PROFILE_NOT_FOUND' | translate }}</h3>
          <p class="text-sm opacity-90">{{ 'DOCTOR_PORTAL.PROFILE_NOT_FOUND_HINT' | translate }}</p>
        </div>
      </div>

      <!-- ══════════════ 2. Hero Bento Row: Next Patient Spotlight + Clinical Pulse ══════════════ -->
      <section *ngIf="!profileError()" class="grid lg:grid-cols-12 gap-5">

        <!-- Next Patient Spotlight (7 cols) -->
        <div class="lg:col-span-7 bento-dark flex flex-col justify-between min-h-[245px]">
          <div class="pointer-events-none absolute -top-20 -end-16 w-72 h-72 rounded-full bg-[#0D9488]/15 dark:bg-[#0D9488]/30 blur-3xl"></div>
          <div class="pointer-events-none absolute -bottom-24 -start-12 w-60 h-60 rounded-full bg-cyan-400/15 blur-3xl"></div>

          <div *ngIf="loading()" class="relative z-10 space-y-4 my-auto">
            <div class="h-5 w-32 rounded-full bg-surface-200/70 dark:bg-white/10 animate-pulse"></div>
            <div class="h-8 w-56 rounded-xl bg-surface-200/70 dark:bg-white/10 animate-pulse"></div>
            <div class="h-14 w-full rounded-2xl bg-surface-200/70 dark:bg-white/10 animate-pulse"></div>
          </div>

          <ng-container *ngIf="!loading() && nextPatient() as next">
            <div class="relative z-10 flex items-center justify-between gap-3 mb-5">
              <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/85 dark:bg-white/10 border border-[#0D9488]/20 dark:border-white/15 backdrop-blur-md text-xs font-bold text-[#0A4D68] dark:text-emerald-200">
                <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span>{{ isAr() ? 'المريض القادم' : 'Next Patient' }}</span>
              </div>
              <span class="px-3 py-1 rounded-full bg-white/85 dark:bg-white/12 border border-[#0D9488]/20 dark:border-white/15 text-xs font-bold text-[#0B1F2E] dark:text-white">
                {{ ('STATUS.' + next.status) | translate }}
              </span>
            </div>

            <div class="relative z-10 flex items-center gap-4 mb-5">
              <div class="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br from-[#14B8A6] to-[#0A4D68] text-white border border-white/20 flex items-center justify-center text-lg sm:text-xl font-black shadow-lg shrink-0">
                {{ initials(next.patientName) }}
              </div>
              <div class="min-w-0 flex-1">
                <div class="text-lg sm:text-2xl font-extrabold text-[#0B1F2E] dark:text-white tracking-tight truncate">{{ next.patientName }}</div>
                <div class="text-xs sm:text-sm text-[#0D9488] dark:text-emerald-200/90 font-semibold truncate mt-0.5">
                  {{ next.reasonForVisit || (isAr() ? 'كشف طبي بالمنشأة' : 'Scheduled consultation') }}
                </div>
                <div class="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-surface-600 dark:text-white/80 mt-2">
                  <span class="inline-flex items-center gap-1 font-bold text-[#0B1F2E] dark:text-white">
                    <mat-icon class="!text-[15px] !w-4 !h-4 text-[#0D9488] dark:text-emerald-300">schedule</mat-icon>
                    {{ formatTime(next.scheduledStart) }}
                  </span>
                  <span class="inline-flex items-center gap-1">
                    <mat-icon class="!text-[15px] !w-4 !h-4 text-[#0D9488] dark:text-emerald-300">local_hospital</mat-icon>
                    {{ next.clinicName }}
                  </span>
                </div>
              </div>
            </div>

            <div class="relative z-10 border-t border-dashed border-[#0D9488]/25 dark:border-white/15 pt-4 flex flex-wrap items-center justify-between gap-2.5">
              <span class="text-xs text-surface-500 dark:text-white/65 font-medium">
                {{ isAr() ? 'متاح لديك اليوم:' : 'Today’s load:' }}
                <strong class="text-[#0B1F2E] dark:text-white">{{ todayCount() }}</strong>
              </span>
              <div class="flex items-center gap-2">
                <a routerLink="/doctor/records"
                   class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/85 hover:bg-white dark:bg-white/12 dark:hover:bg-white/20 border border-[#0D9488]/20 dark:border-white/15 text-xs font-bold text-[#0A4D68] dark:text-white transition-all">
                  <mat-icon class="!text-[16px] !w-4 !h-4">folder_open</mat-icon>
                  <span>{{ 'NAV.PATIENT_RECORDS' | translate }}</span>
                </a>
                <a routerLink="/doctor/queue"
                   class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#0A4D68] to-[#0D9488] hover:from-[#083C52] hover:to-[#0F766E] dark:bg-white dark:from-white dark:to-white dark:text-[#0B1F2E] text-white text-xs font-extrabold shadow-md transition-all">
                  <span>{{ 'NAV.QUEUE' | translate }}</span>
                  <mat-icon class="!text-[15px] !w-4 !h-4 rtl-flip">arrow_forward</mat-icon>
                </a>
              </div>
            </div>
          </ng-container>

          <div *ngIf="!loading() && !nextPatient()" class="relative z-10 flex flex-col justify-between h-full gap-4">
            <div>
              <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/85 dark:bg-white/10 border border-[#0D9488]/20 dark:border-white/15 text-xs font-bold text-[#0A4D68] dark:text-emerald-200 mb-3">
                <mat-icon class="!text-[15px] !w-4 !h-4 text-[#0D9488]">event_available</mat-icon>
                <span>{{ isAr() ? 'جدولك هادئ الآن' : 'Schedule is clear' }}</span>
              </div>
              <h2 class="text-xl sm:text-2xl font-extrabold text-[#0B1F2E] dark:text-white tracking-tight">
                {{ isAr() ? 'لا توجد كشوفات قادمة حالياً' : 'No upcoming consultations right now' }}
              </h2>
              <p class="text-xs sm:text-sm text-surface-600 dark:text-white/70 mt-1.5 max-w-md">
                {{ isAr() ? 'يمكنك مراجعة جدول عملك الأسبوعي أو متابعة السجلات الطبية للمرضى.' : 'Review your weekly working hours or manage patient medical records.' }}
              </p>
            </div>
            <div class="flex flex-wrap gap-2">
              <a routerLink="/doctor/schedule"
                 class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#0A4D68] to-[#0D9488] hover:from-[#083C52] hover:to-[#0F766E] text-white text-xs sm:text-sm font-extrabold shadow-md transition-all">
                <mat-icon class="!text-[18px]">schedule</mat-icon>
                <span>{{ 'NAV.SCHEDULE' | translate }}</span>
              </a>
              <a routerLink="/doctor/appointments"
                 class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/85 hover:bg-white dark:bg-white/10 dark:hover:bg-white/20 border border-[#0D9488]/20 dark:border-white/15 text-[#0A4D68] dark:text-white text-xs sm:text-sm font-bold transition-all">
                <span>{{ 'NAV.APPOINTMENTS' | translate }}</span>
              </a>
            </div>
          </div>
        </div>

        <!-- Clinical Pulse Bento Card (5 cols) -->
        <div class="lg:col-span-5 bento-card flex flex-col justify-between gap-4">
          <div class="flex items-center justify-between">
            <div>
              <div class="text-[11px] font-bold uppercase tracking-wider text-[#0D9488] dark:text-emerald-400">
                {{ isAr() ? 'ملخص الأداء' : 'Clinical Pulse' }}
              </div>
              <h2 class="text-base sm:text-lg font-extrabold text-surface-900 dark:text-white">
                {{ 'DOCTOR_PORTAL.DASHBOARD_TITLE' | translate }}
              </h2>
            </div>
            <div class="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200/70 dark:border-amber-800/50 text-amber-600 dark:text-amber-400 font-extrabold text-sm">
              <mat-icon class="!text-[16px] !w-4 !h-4">star</mat-icon>
              <span>{{ doctor()?.rating ? (doctor()!.rating! | number:'1.1-1') : '5.0' }}</span>
              <span class="text-[11px] font-medium text-amber-700/70 dark:text-amber-300/70">({{ doctor()?.totalReviews || 0 }})</span>
            </div>
          </div>

          <div class="grid grid-cols-3 gap-2.5">
            <a routerLink="/doctor/appointments" class="kpi-card !p-3.5 text-center !items-center">
              <div class="text-2xl font-black text-[#0B1F2E] dark:text-white tabular-nums">{{ todayCount() }}</div>
              <div class="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mt-1 truncate">{{ 'ADMIN.TODAY' | translate }}</div>
            </a>
            <a routerLink="/doctor/appointments" class="kpi-card !p-3.5 text-center !items-center">
              <div class="text-2xl font-black text-[#0D9488] dark:text-emerald-400 tabular-nums">{{ upcoming().length }}</div>
              <div class="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mt-1 truncate">{{ 'PATIENT.UPCOMING' | translate }}</div>
            </a>
            <a routerLink="/doctor/records" class="kpi-card !p-3.5 text-center !items-center">
              <div class="text-2xl font-black text-emerald-600 dark:text-emerald-400 tabular-nums">{{ completedCount() }}</div>
              <div class="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mt-1 truncate">{{ 'STATUS.Completed' | translate }}</div>
            </a>
          </div>

          <div class="rounded-2xl bg-[#eef9fa]/80 dark:bg-[#0B1F2E]/40 border border-[#0D9488]/25 dark:border-emerald-900/50 p-3.5 flex items-center justify-between gap-3">
            <div class="text-xs font-semibold text-[#0A4D68] dark:text-emerald-200">
              {{ isAr() ? 'تحديث الإجازات أو ساعات العمل' : 'Need to adjust hours or time-off?' }}
            </div>
            <a routerLink="/doctor/time-off" class="px-3 py-1.5 rounded-xl bg-white dark:bg-surface-900 text-[#0D9488] text-xs font-bold shadow-sm hover:bg-[#eef9fa] transition-colors shrink-0">
              {{ 'NAV.TIME_OFF' | translate }}
            </a>
          </div>
        </div>
      </section>

      <!-- ══════════════ 3. Main Bento Grid: Appointments + Quick Clinical Tools ══════════════ -->
      <section *ngIf="!profileError()" class="grid lg:grid-cols-12 gap-5">

        <!-- Today's / Upcoming Appointments (8 cols) -->
        <div class="lg:col-span-8 bento-card !p-0 overflow-hidden">
          <div class="px-5 sm:px-6 py-4 border-b border-surface-100 dark:border-surface-800 flex items-center justify-between">
            <h2 class="text-base font-extrabold text-surface-900 dark:text-white flex items-center gap-2.5">
              <span class="w-8 h-8 rounded-xl bg-[#eef9fa] dark:bg-[#0B1F2E]/60 text-[#0D9488] flex items-center justify-center">
                <mat-icon class="!text-[18px]">timeline</mat-icon>
              </span>
              <span>{{ 'DOCTOR_PORTAL.TODAY_APPOINTMENTS' | translate }}</span>
            </h2>
            <a routerLink="/doctor/appointments"
               class="inline-flex items-center gap-1 text-xs sm:text-sm text-[#0D9488] dark:text-emerald-300 font-bold hover:text-[#0A4D68] transition-colors">
              <span>{{ 'COMMON.VIEW_ALL' | translate }}</span>
              <mat-icon class="!text-base !w-4 !h-4 rtl-flip">arrow_forward</mat-icon>
            </a>
          </div>

          <div class="p-4 sm:p-5">
            <div *ngIf="loading()" class="grid sm:grid-cols-2 gap-3">
              <div *ngFor="let i of [1,2,3,4]" class="p-4 rounded-2xl border border-surface-100 dark:border-surface-800 space-y-2.5">
                <div class="skeleton h-4 w-2/3 rounded"></div>
                <div class="skeleton h-3 w-1/2 rounded"></div>
                <div class="skeleton h-3 w-full rounded"></div>
              </div>
            </div>

            <div *ngIf="!loading() && displayAppointments().length === 0" class="empty-state !py-12">
              <div class="w-14 h-14 rounded-2xl bg-[#eef9fa] dark:bg-[#0B1F2E]/50 text-[#0D9488] flex items-center justify-center mb-3">
                <mat-icon class="!text-3xl">event_available</mat-icon>
              </div>
              <p class="text-sm font-semibold text-surface-500">{{ 'COMMON.NO_DATA' | translate }}</p>
            </div>

            <div *ngIf="!loading() && displayAppointments().length > 0" class="grid sm:grid-cols-2 gap-3.5">
              <a *ngFor="let a of displayAppointments().slice(0, 6)"
                 routerLink="/doctor/appointments"
                 class="group rounded-2xl border border-surface-200/75 dark:border-surface-800 bg-surface-50/50 dark:bg-surface-800/40 p-4 hover:bg-white dark:hover:bg-surface-800 hover:border-[#0D9488]/45 hover:shadow-soft-md transition-all flex flex-col justify-between gap-3">
                <div class="flex items-start justify-between gap-2">
                  <div class="flex items-center gap-2.5 min-w-0">
                    <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0B1F2E] to-[#0D9488] text-white flex items-center justify-center text-xs font-bold shrink-0">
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
                  <span class="inline-flex items-center gap-1 font-bold text-[#0A4D68] dark:text-emerald-300">
                    <mat-icon class="!text-[15px] !w-4 !h-4">schedule</mat-icon>
                    {{ formatTime(a.scheduledStart) }}
                  </span>
                  <span class="text-surface-500 dark:text-surface-400 truncate max-w-[140px]">{{ a.clinicName }}</span>
                </div>
              </a>
            </div>
          </div>
        </div>

        <!-- Quick Clinical Tools (4 cols) -->
        <div class="lg:col-span-4 bento-card !p-0 overflow-hidden h-fit">
          <div class="px-5 py-4 border-b border-surface-100 dark:border-surface-800">
            <h2 class="text-base font-extrabold text-surface-900 dark:text-white flex items-center gap-2.5">
              <span class="w-8 h-8 rounded-xl bg-[#eef9fa] dark:bg-[#0B1F2E]/60 text-[#0D9488] flex items-center justify-center">
                <mat-icon class="!text-[18px]">bolt</mat-icon>
              </span>
              <span>{{ isAr() ? 'أدوات سريعة' : 'Quick Actions' }}</span>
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
      </section>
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

  todayLabel = computed(() =>
    new Date().toLocaleDateString(this.isAr() ? 'ar-EG' : 'en-US', { weekday: 'long', month: 'long', day: 'numeric' })
  );

  greetingText = computed(() => {
    const h = new Date().getHours();
    if (this.isAr()) return h < 12 ? 'صباح الخير' : h < 17 ? 'مساء الخير' : 'مساء الخير';
    return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
  });

  todayAppointments = computed(() => {
    const today = new Date().toISOString().slice(0, 10);
    return this.appointments().filter(a => a.scheduledStart.startsWith(today));
  });
  upcoming = computed(() =>
    this.appointments()
      .filter(a => new Date(a.scheduledStart) >= new Date() && a.status !== 'Cancelled' && a.status !== 'NoShow')
      .sort((a, b) => new Date(a.scheduledStart).getTime() - new Date(b.scheduledStart).getTime())
  );
  nextPatient = computed(() => this.upcoming()[0] ?? this.todayAppointments()[0] ?? null);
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
