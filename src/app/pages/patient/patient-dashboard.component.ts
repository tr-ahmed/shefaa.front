import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { TranslateModule } from '@ngx-translate/core';
import { DataService } from '../../core/services/data.service';
import { AuthService } from '../../core/services/auth.service';
import { LanguageService } from '../../core/services/language.service';
import { AppointmentDto, MedicalRecordDto, PatientDto, SpecialtyDto } from '../../core/models';
import { AppointmentChatDialogComponent } from '../../shared/components/appointment-chat-dialog.component';

@Component({
  selector: 'app-patient-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, MatIconModule, MatDialogModule, TranslateModule],
  template: `
    <div class="space-y-6 pb-4 animate-fade-in">

      <!-- ══════════════ 1. Airy Editorial Greeting Bar ══════════════ -->
      <header class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-1">
        <div>
          <div class="flex items-center gap-2 text-xs font-semibold text-surface-500 dark:text-surface-400 mb-1">
            <span>{{ todayLabel() }}</span>
            <span *ngIf="patient()?.medicalRecordNumber" class="text-surface-300 dark:text-surface-600">•</span>
            <span *ngIf="patient()?.medicalRecordNumber"
                  class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-300 font-mono text-[11px]">
              {{ patient()?.medicalRecordNumber }}
            </span>
          </div>
          <h1 class="text-2xl sm:text-3xl font-black text-surface-900 dark:text-white tracking-tight">
            {{ greetingText() }}، <span class="text-[#0D9488] dark:text-emerald-400">{{ auth.user()?.firstName || ('ROLES.Patient' | translate) }}</span>
          </h1>
        </div>

        <div class="flex items-center gap-2.5">
          <a routerLink="/doctors"
             class="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full border border-surface-200 dark:border-surface-700 bg-white dark:bg-surface-900 text-surface-700 dark:text-surface-200 text-xs sm:text-sm font-bold hover:border-[#0D9488] hover:text-[#0A4D68] dark:hover:text-emerald-300 transition-all">
            <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">search</mat-icon>
            <span>{{ 'NAV.DOCTORS' | translate }}</span>
          </a>
          <a routerLink="/patient/book"
             class="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#0A4D68] hover:bg-[#083C52] text-white text-xs sm:text-sm font-bold shadow-[0_8px_20px_-6px_rgba(10,77,104,0.55)] active:scale-[0.98] transition-all">
            <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">add</mat-icon>
            <span>{{ 'PATIENT.QUICK_BOOK' | translate }}</span>
          </a>
        </div>
      </header>

      <!-- ══════════════ 2. Hero Bento Row: Next Visit Pass + Health ID ══════════════ -->
      <section class="grid lg:grid-cols-12 gap-5">

        <!-- Next Appointment Boarding Pass (7 cols) -->
        <div class="lg:col-span-7 bento-dark rounded-[28px] flex flex-col justify-between min-h-[260px]">
          <div class="pointer-events-none absolute -top-20 -end-16 w-72 h-72 rounded-full bg-[#0D9488]/15 dark:bg-[#0D9488]/30 blur-3xl"></div>
          <div class="pointer-events-none absolute -bottom-24 -start-12 w-60 h-60 rounded-full bg-cyan-400/15 blur-3xl"></div>

          <!-- Loading state -->
          <div *ngIf="loading()" class="relative z-10 space-y-4 my-auto">
            <div class="h-5 w-32 rounded-full bg-surface-200/70 dark:bg-white/10 animate-pulse"></div>
            <div class="h-8 w-56 rounded-xl bg-surface-200/70 dark:bg-white/10 animate-pulse"></div>
            <div class="h-14 w-full rounded-2xl bg-surface-200/70 dark:bg-white/10 animate-pulse"></div>
          </div>

          <!-- Active Next Appointment Pass -->
          <ng-container *ngIf="!loading() && nextAppointment() as next">
            <div class="relative z-10 flex items-center justify-between gap-3 mb-5">
              <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/85 dark:bg-white/10 border border-[#0D9488]/20 dark:border-white/15 backdrop-blur-md text-xs font-bold text-[#0A4D68] dark:text-emerald-200">
                <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span>{{ isAr() ? 'موعدك القادم' : 'Next Appointment' }}</span>
                <span class="text-surface-300 dark:text-white/50">·</span>
                <span class="text-[#0B1F2E] dark:text-white font-extrabold">{{ relativeDayLabel(next.scheduledStart) }}</span>
              </div>

              <div class="flex items-center gap-2">
                <span *ngIf="next.queueNumber"
                      class="px-2.5 py-1 rounded-full bg-amber-100 dark:bg-amber-400/20 border border-amber-300/60 dark:border-amber-300/30 text-amber-800 dark:text-amber-200 text-xs font-extrabold">
                  {{ isAr() ? 'دورك' : 'Queue' }} #{{ next.queueNumber }}
                </span>
                <span class="px-2.5 py-1 rounded-full text-[11px] font-bold" [ngClass]="passStatusClass(next.status)">
                  {{ ('STATUS.' + next.status) | translate }}
                </span>
              </div>
            </div>

            <!-- Doctor & Clinic Row -->
            <div class="relative z-10 flex items-center gap-4 mb-5">
              <div class="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br from-[#14B8A6] to-[#0A4D68] text-white border border-white/20 flex items-center justify-center text-lg sm:text-xl font-black shadow-lg shrink-0">
                {{ initials(next.doctorName) }}
              </div>
              <div class="min-w-0 flex-1">
                <div class="text-lg sm:text-2xl font-extrabold text-[#0B1F2E] dark:text-white tracking-tight truncate">{{ next.doctorName }}</div>
                <div class="text-xs sm:text-sm text-[#0D9488] dark:text-emerald-200/90 font-semibold truncate mt-0.5">
                  {{ next.doctorSpecialty }}
                </div>
                <div class="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-surface-600 dark:text-white/75 mt-2">
                  <span class="inline-flex items-center gap-1">
                    <mat-icon class="!text-[15px] !w-4 !h-4 text-[#0D9488] dark:text-emerald-300">local_hospital</mat-icon>
                    {{ next.clinicName }}
                  </span>
                  <span class="inline-flex items-center gap-1 font-bold text-[#0B1F2E] dark:text-white">
                    <mat-icon class="!text-[15px] !w-4 !h-4 text-[#0D9488] dark:text-emerald-300">schedule</mat-icon>
                    {{ formatFullDate(next.scheduledStart) }} · {{ formatTime(next.scheduledStart) }}
                  </span>
                </div>
              </div>
            </div>

            <!-- Ticket Stub Divider -->
            <div class="relative z-10 border-t border-dashed border-[#0D9488]/25 dark:border-white/15 pt-4 flex flex-wrap items-center justify-between gap-3">
              <div class="flex items-center gap-2.5">
                <div *ngIf="next.confirmationCode" class="px-3 py-1.5 rounded-xl bg-white/85 dark:bg-white/8 border border-[#0D9488]/20 dark:border-white/10">
                  <div class="text-[9px] uppercase tracking-wider text-surface-500 dark:text-white/50">{{ 'ADMIN.CODE' | translate }}</div>
                  <div class="text-xs font-mono font-bold text-[#0A4D68] dark:text-emerald-200 tracking-wider">{{ next.confirmationCode }}</div>
                </div>
                <div *ngIf="next.consultationFee" class="px-3 py-1.5 rounded-xl bg-white/85 dark:bg-white/8 border border-[#0D9488]/20 dark:border-white/10">
                  <div class="text-[9px] uppercase tracking-wider text-surface-500 dark:text-white/50">{{ 'APPOINTMENT.PAYMENT_AMOUNT' | translate }}</div>
                  <div class="text-xs font-bold text-[#0B1F2E] dark:text-white">{{ next.consultationFee }} {{ 'COMMON.CURRENCY' | translate }}</div>
                </div>
              </div>

              <div class="flex items-center gap-2">
                <button type="button" (click)="openChat(next)"
                        class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/85 hover:bg-white dark:bg-white/12 dark:hover:bg-white/20 border border-[#0D9488]/20 dark:border-white/15 text-xs font-bold text-[#0A4D68] dark:text-white transition-all">
                  <mat-icon class="!text-[16px] !w-4 !h-4">chat_bubble_outline</mat-icon>
                  <span>{{ isAr() ? 'محادثة' : 'Chat' }}</span>
                </button>
                <a *ngIf="next.isTelemedicine && next.telemedicineUrl"
                   [href]="next.telemedicineUrl" target="_blank" rel="noopener"
                   class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white shadow-md transition-all">
                  <mat-icon class="!text-[16px] !w-4 !h-4">videocam</mat-icon>
                  <span>{{ isAr() ? 'مكالمة فيديو' : 'Video' }}</span>
                </a>
                <a routerLink="/patient/appointments"
                   class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#0A4D68] to-[#0D9488] hover:from-[#083C52] hover:to-[#0F766E] dark:bg-white dark:from-white dark:to-white dark:text-[#0B1F2E] text-white text-xs font-extrabold shadow-md transition-all">
                  <span>{{ isAr() ? 'التفاصيل' : 'Details' }}</span>
                  <mat-icon class="!text-[15px] !w-4 !h-4 rtl-flip">arrow_forward</mat-icon>
                </a>
              </div>
            </div>
          </ng-container>

          <!-- Empty Pass State (No upcoming visit) -->
          <div *ngIf="!loading() && !nextAppointment()" class="relative z-10 flex flex-col justify-between h-full gap-5">
            <div>
              <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/85 dark:bg-white/10 border border-[#0D9488]/20 dark:border-white/15 text-xs font-bold text-[#0A4D68] dark:text-emerald-200 mb-3">
                <mat-icon class="!text-[15px] !w-4 !h-4 text-[#0D9488]">verified_user</mat-icon>
                <span>{{ isAr() ? 'رعاية صحية ذكية' : 'Smart Healthcare' }}</span>
              </div>
              <h2 class="text-xl sm:text-2xl font-extrabold text-[#0B1F2E] dark:text-white tracking-tight">
                {{ isAr() ? 'جاهز لحجز زيارتك القادمة؟' : 'Ready to book your next visit?' }}
              </h2>
              <p class="text-xs sm:text-sm text-surface-600 dark:text-white/70 mt-1.5 max-w-md leading-relaxed">
                {{ isAr() ? 'اختر التخصص المناسب واحجز مع نخبة الأطباء في أقرب منشأة طبية في أقل من دقيقة.' : 'Choose a specialty and book with top doctors at a nearby medical facility in under a minute.' }}
              </p>
            </div>
            <div class="flex flex-wrap items-center gap-2.5">
              <a routerLink="/patient/book"
                 class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#0A4D68] to-[#0D9488] hover:from-[#083C52] hover:to-[#0F766E] text-white text-sm font-extrabold shadow-md transition-all">
                <mat-icon class="!text-[18px]">calendar_add_on</mat-icon>
                <span>{{ 'PATIENT.BOOK_NOW' | translate }}</span>
              </a>
              <a routerLink="/clinics"
                 class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/85 hover:bg-white dark:bg-white/10 dark:hover:bg-white/20 border border-[#0D9488]/20 dark:border-white/15 text-[#0A4D68] dark:text-white text-sm font-bold transition-all">
                <mat-icon class="!text-[18px]">local_hospital</mat-icon>
                <span>{{ 'NAV.CLINICS' | translate }}</span>
              </a>
            </div>
          </div>
        </div>

        <!-- Personal Health Identity Card (5 cols) -->
        <div class="lg:col-span-5 rounded-[28px] bg-white dark:bg-surface-900 border border-surface-200/80 dark:border-surface-800 p-5 sm:p-6 shadow-[0_8px_30px_-12px_rgba(15,23,42,0.08)] flex flex-col justify-between">
          <!-- Top: Title + Circular Progress Ring -->
          <div class="flex items-center justify-between gap-3 mb-4">
            <div>
              <div class="text-[11px] font-bold uppercase tracking-wider text-[#0D9488] dark:text-emerald-400">
                {{ isAr() ? 'الهوية الصحية' : 'Health ID' }}
              </div>
              <h2 class="text-base sm:text-lg font-extrabold text-surface-900 dark:text-white mt-0.5">
                {{ isAr() ? 'ملفك الطبي السريع' : 'Medical Snapshot' }}
              </h2>
            </div>

            <!-- Profile Completeness Ring -->
            <a routerLink="/patient/profile" class="relative w-12 h-12 flex items-center justify-center group"
               [title]="isAr() ? 'اكتمال الملف الطبي' : 'Profile completeness'">
              <svg class="w-12 h-12 -rotate-90" viewBox="0 0 44 44">
                <circle cx="22" cy="22" r="18" fill="none" stroke="currentColor" stroke-width="4"
                        class="text-surface-100 dark:text-surface-800" />
                <circle cx="22" cy="22" r="18" fill="none" stroke="currentColor" stroke-width="4"
                        stroke-linecap="round"
                        class="text-[#0D9488] transition-all duration-700"
                        [attr.stroke-dasharray]="113.1"
                        [attr.stroke-dashoffset]="113.1 - (113.1 * profileCompletion() / 100)" />
              </svg>
              <span class="absolute text-[10px] font-extrabold text-surface-800 dark:text-surface-100 tabular-nums">
                {{ profileCompletion() }}%
              </span>
            </a>
          </div>

          <!-- 2x2 Tactile Vitals Grid -->
          <div class="grid grid-cols-2 gap-2.5 mb-4">
            <div class="rounded-2xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-100 dark:border-rose-900/40 p-3">
              <div class="flex items-center gap-1.5 text-[11px] font-semibold text-rose-700/80 dark:text-rose-300">
                <mat-icon class="!text-[15px] !w-4 !h-4">bloodtype</mat-icon>
                <span>{{ isAr() ? 'فصيلة الدم' : 'Blood Type' }}</span>
              </div>
              <div class="text-lg font-black text-rose-700 dark:text-rose-300 mt-1 font-mono">
                {{ bloodTypeLabel() }}
              </div>
            </div>

            <div class="rounded-2xl bg-[#eef9fa]/75 dark:bg-[#0B1F2E]/40 border border-[#0D9488]/25 dark:border-emerald-900/50 p-3">
              <div class="flex items-center gap-1.5 text-[11px] font-semibold text-[#0A4D68] dark:text-emerald-300">
                <mat-icon class="!text-[15px] !w-4 !h-4">shield</mat-icon>
                <span>{{ isAr() ? 'التأمين الطبي' : 'Insurance' }}</span>
              </div>
              <div class="text-xs sm:text-sm font-extrabold text-surface-900 dark:text-white mt-1.5 truncate">
                {{ patient()?.insuranceProvider || (isAr() ? 'غير مسجل' : 'Not set') }}
              </div>
            </div>

            <div class="rounded-2xl bg-amber-50/70 dark:bg-amber-950/25 border border-amber-100 dark:border-amber-900/40 p-3">
              <div class="flex items-center gap-1.5 text-[11px] font-semibold text-amber-800 dark:text-amber-300">
                <mat-icon class="!text-[15px] !w-4 !h-4">warning_amber</mat-icon>
                <span>{{ isAr() ? 'الحساسية' : 'Allergies' }}</span>
              </div>
              <div class="text-xs font-bold text-surface-800 dark:text-surface-200 mt-1.5 truncate">
                {{ patient()?.allergies || (isAr() ? 'لا توجد' : 'None') }}
              </div>
            </div>

            <div class="rounded-2xl bg-surface-50 dark:bg-surface-800/70 border border-surface-200/70 dark:border-surface-700/70 p-3">
              <div class="flex items-center gap-1.5 text-[11px] font-semibold text-surface-500 dark:text-surface-400">
                <mat-icon class="!text-[15px] !w-4 !h-4">monitor_heart</mat-icon>
                <span>{{ isAr() ? 'أمراض مزمنة' : 'Conditions' }}</span>
              </div>
              <div class="text-xs font-bold text-surface-800 dark:text-surface-200 mt-1.5 truncate">
                {{ patient()?.chronicDiseases || (isAr() ? 'لا توجد' : 'None') }}
              </div>
            </div>
          </div>

          <a routerLink="/patient/profile"
             class="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-surface-50 dark:bg-surface-800/80 hover:bg-[#eef9fa] dark:hover:bg-[#0B1F2E]/40 text-xs font-bold text-surface-700 dark:text-surface-200 hover:text-[#0A4D68] dark:hover:text-emerald-300 transition-colors">
            <span>{{ isAr() ? 'تحديث بياناتك الصحية والطوارئ' : 'Update health & emergency info' }}</span>
            <mat-icon class="!text-[16px] !w-4 !h-4 rtl-flip">arrow_forward</mat-icon>
          </a>
        </div>
      </section>

      <!-- ══════════════ 3. Sleek Segmented Metrics Bar ══════════════ -->
      <section class="grid grid-cols-3 gap-3 sm:gap-4">
        <a routerLink="/patient/appointments"
           class="group kpi-card !flex-row items-center justify-between gap-2">
          <div>
            <div class="kpi-label">{{ 'PATIENT.UPCOMING' | translate }}</div>
            <div class="kpi-value mt-1.5">{{ upcoming().length }}</div>
          </div>
          <div class="hidden sm:flex kpi-icon-teal group-hover:scale-105 transition-transform">
            <mat-icon>event</mat-icon>
          </div>
        </a>

        <a routerLink="/patient/appointments"
           class="group kpi-card !flex-row items-center justify-between gap-2">
          <div>
            <div class="kpi-label">{{ 'PATIENT.PAST' | translate }}</div>
            <div class="text-2xl sm:text-[28px] font-extrabold text-emerald-700 dark:text-emerald-400 tracking-tight leading-none mt-1.5 tabular-nums">{{ completed().length }}</div>
          </div>
          <div class="hidden sm:flex kpi-icon-emerald group-hover:scale-105 transition-transform">
            <mat-icon>task_alt</mat-icon>
          </div>
        </a>

        <a routerLink="/patient/medical-records"
           class="group kpi-card !flex-row items-center justify-between gap-2">
          <div>
            <div class="kpi-label">{{ 'NAV.MY_PRESCRIPTIONS' | translate }}</div>
            <div class="kpi-value mt-1.5">{{ records().length }}</div>
          </div>
          <div class="hidden sm:flex kpi-icon-brand group-hover:scale-105 transition-transform">
            <mat-icon>medication</mat-icon>
          </div>
        </a>
      </section>

      <!-- ══════════════ 4. Bottom Bento: Schedule + Latest Prescription ══════════════ -->
      <section class="grid lg:grid-cols-12 gap-5">

        <!-- Upcoming Schedule + Specialty Quick Launchpad (7 cols) -->
        <div class="lg:col-span-7 space-y-5">
          <!-- Remaining Upcoming Visits -->
          <div class="rounded-[24px] bg-white dark:bg-surface-900 border border-surface-200/80 dark:border-surface-800 p-5">
            <div class="flex items-center justify-between mb-4">
              <h2 class="text-base font-extrabold text-surface-900 dark:text-white flex items-center gap-2">
                <mat-icon class="text-[#0D9488] !text-[20px]">calendar_month</mat-icon>
                <span>{{ isAr() ? 'جدول مواعيدك القادمة' : 'Upcoming Schedule' }}</span>
              </h2>
              <a routerLink="/patient/appointments"
                 class="text-xs font-bold text-[#0D9488] hover:text-[#0A4D68] inline-flex items-center gap-1">
                <span>{{ 'COMMON.VIEW_ALL' | translate }}</span>
                <mat-icon class="!text-[15px] !w-4 !h-4 rtl-flip">arrow_forward</mat-icon>
              </a>
            </div>

            <div *ngIf="upcoming().length === 0" class="py-8 text-center text-sm text-surface-400">
              {{ 'PATIENT.NO_UPCOMING' | translate }}
            </div>

            <div *ngIf="upcoming().length > 0" class="space-y-2.5">
              <a *ngFor="let a of upcoming().slice(0, 4)"
                 routerLink="/patient/appointments"
                 class="flex items-center gap-3.5 p-3 rounded-2xl border border-surface-100 dark:border-surface-800 hover:border-[#0D9488]/40 hover:bg-[#F7FBFC] dark:hover:bg-surface-800/60 transition-all group">
                <div class="w-12 h-12 rounded-2xl bg-[#eef9fa] dark:bg-[#0B1F2E]/60 text-[#0A4D68] dark:text-emerald-300 flex flex-col items-center justify-center shrink-0 font-extrabold">
                  <span class="text-[10px] leading-none opacity-80">{{ formatMonth(a.scheduledStart) }}</span>
                  <span class="text-base leading-tight mt-0.5 tabular-nums">{{ formatDay(a.scheduledStart) }}</span>
                </div>
                <div class="flex-1 min-w-0">
                  <div class="font-bold text-sm text-surface-900 dark:text-white truncate group-hover:text-[#0A4D68] dark:group-hover:text-emerald-300">
                    {{ a.doctorName }}
                  </div>
                  <div class="text-xs text-surface-500 dark:text-surface-400 truncate mt-0.5">
                    {{ formatTime(a.scheduledStart) }} · {{ a.clinicName }}
                  </div>
                </div>
                <span class="badge shrink-0" [ngClass]="statusBadge(a.status)">{{ ('STATUS.' + a.status) | translate }}</span>
              </a>
            </div>
          </div>

          <!-- 1-Tap Specialty Booking Strip -->
          <div *ngIf="specialties().length > 0"
               class="rounded-[24px] bg-white dark:bg-surface-900 border border-surface-200/80 dark:border-surface-800 p-5">
            <div class="flex items-center justify-between mb-3.5">
              <h2 class="text-sm font-extrabold text-surface-900 dark:text-white">
                {{ isAr() ? 'حجز سريع حسب التخصص' : 'Quick Book by Specialty' }}
              </h2>
              <a routerLink="/patient/book" class="text-xs font-bold text-[#0D9488]">
                {{ 'COMMON.ALL' | translate }}
              </a>
            </div>
            <div class="flex flex-wrap gap-2">
              <a *ngFor="let s of specialties().slice(0, 8)"
                 [routerLink]="['/doctors']"
                 [queryParams]="{ specialtyId: s.id }"
                 class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold bg-surface-50 dark:bg-surface-800 border border-surface-200/80 dark:border-surface-700 text-surface-700 dark:text-surface-200 hover:bg-[#0A4D68] hover:text-white hover:border-[#0A4D68] transition-all">
                <mat-icon class="!text-[15px] !w-4 !h-4 opacity-75">medical_services</mat-icon>
                <span>{{ isAr() ? (s.nameAr || s.name) : s.name }}</span>
              </a>
            </div>
          </div>
        </div>

        <!-- Latest Prescription & Follow-Up Card (5 cols) -->
        <div class="lg:col-span-5 rounded-[24px] bg-white dark:bg-surface-900 border border-surface-200/80 dark:border-surface-800 p-5 flex flex-col justify-between">
          <div>
            <div class="flex items-center justify-between mb-4">
              <h2 class="text-base font-extrabold text-surface-900 dark:text-white flex items-center gap-2">
                <mat-icon class="text-[#0D9488] !text-[20px]">receipt_long</mat-icon>
                <span>{{ isAr() ? 'آخر روشتة وكشف طبي' : 'Latest Prescription' }}</span>
              </h2>
              <a routerLink="/patient/medical-records"
                 class="text-xs font-bold text-[#0D9488] hover:text-[#0A4D68]">
                {{ 'COMMON.VIEW_ALL' | translate }}
              </a>
            </div>

            <ng-container *ngIf="latestRecord() as rec; else noRecords">
              <div class="rounded-2xl bg-surface-50/90 dark:bg-surface-800/60 border border-surface-200/60 dark:border-surface-700/60 p-4 mb-4">
                <div class="flex items-center justify-between gap-2 text-xs text-surface-500 dark:text-surface-400 mb-1.5">
                  <span class="font-bold text-surface-800 dark:text-surface-100">{{ rec.doctorName }}</span>
                  <span>{{ formatFullDate(rec.recordDate) }}</span>
                </div>
                <p *ngIf="rec.diagnosis" class="text-sm font-bold text-[#0A4D68] dark:text-emerald-300 leading-snug">
                  {{ rec.diagnosis }}
                </p>
                <p *ngIf="rec.treatmentPlan" class="text-xs text-surface-600 dark:text-surface-300 mt-1.5 line-clamp-2 leading-relaxed">
                  {{ rec.treatmentPlan }}
                </p>
              </div>

              <!-- Prescribed Medications Chips -->
              <div *ngIf="rec.prescriptions?.length" class="space-y-2 mb-4">
                <div class="text-[11px] font-bold uppercase tracking-wider text-surface-400">
                  {{ isAr() ? 'الأدوية الموصوفة' : 'Prescribed Medications' }}
                </div>
                <div *ngFor="let rx of rec.prescriptions.slice(0, 3)"
                     class="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border border-surface-100 dark:border-surface-800 bg-white dark:bg-surface-900/60">
                  <div class="flex items-center gap-2.5 min-w-0">
                    <span class="w-8 h-8 rounded-lg bg-[#eef9fa] dark:bg-[#0B1F2E]/60 text-[#0D9488] flex items-center justify-center shrink-0">
                      <mat-icon class="!text-[16px]">medication</mat-icon>
                    </span>
                    <div class="min-w-0">
                      <div class="text-xs font-extrabold text-surface-900 dark:text-white truncate">{{ rx.medicationName }}</div>
                      <div class="text-[11px] text-surface-500 truncate">{{ rx.frequency || rx.dosage || '—' }}</div>
                    </div>
                  </div>
                  <span *ngIf="rx.duration" class="text-[11px] font-bold text-[#0A4D68] dark:text-emerald-300 bg-[#eef9fa] dark:bg-[#0B1F2E]/60 px-2 py-0.5 rounded-lg shrink-0">
                    {{ rx.duration }}
                  </span>
                </div>
              </div>

              <!-- Follow-Up Alert -->
              <div *ngIf="rec.followUpRequired && rec.followUpDate"
                   class="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/60 text-xs text-amber-800 dark:text-amber-300 mb-3">
                <mat-icon class="!text-[18px] shrink-0">event_repeat</mat-icon>
                <span>
                  {{ isAr() ? 'موعد متابعة مقترح:' : 'Recommended follow-up:' }}
                  <strong>{{ formatFullDate(rec.followUpDate) }}</strong>
                </span>
              </div>
            </ng-container>

            <ng-template #noRecords>
              <div class="py-10 text-center">
                <div class="w-12 h-12 rounded-2xl bg-surface-100 dark:bg-surface-800 text-surface-400 mx-auto flex items-center justify-center mb-3">
                  <mat-icon>description</mat-icon>
                </div>
                <p class="text-sm font-semibold text-surface-500">
                  {{ isAr() ? 'لا توجد روشتات مسجلة بعد' : 'No medical records yet' }}
                </p>
              </div>
            </ng-template>
          </div>

          <a routerLink="/patient/medical-records"
             class="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl border border-surface-200 dark:border-surface-700 text-xs font-bold text-surface-700 dark:text-surface-200 hover:border-[#0D9488] hover:text-[#0A4D68] dark:hover:text-emerald-300 transition-colors mt-2">
            <mat-icon class="!text-[16px]">folder_open</mat-icon>
            <span>{{ isAr() ? 'فتح سجل الروشتات الكامل' : 'Open Full Medical Records' }}</span>
          </a>
        </div>
      </section>
    </div>
  `
})
export class PatientDashboardComponent implements OnInit {
  private data = inject(DataService);
  private lang = inject(LanguageService);
  private dialog = inject(MatDialog);
  auth = inject(AuthService);

  loading = signal(true);
  patient = signal<PatientDto | null>(null);
  appointments = signal<AppointmentDto[]>([]);
  records = signal<MedicalRecordDto[]>([]);
  specialties = signal<SpecialtyDto[]>([]);

  isAr = computed(() => this.lang.currentLang() === 'ar');

  upcoming = computed(() =>
    this.appointments()
      .filter(a => a.status !== 'Cancelled' && a.status !== 'NoShow' && a.status !== 'Completed')
      .sort((a, b) => new Date(a.scheduledStart).getTime() - new Date(b.scheduledStart).getTime())
  );

  nextAppointment = computed(() => this.upcoming()[0] ?? null);
  completed = computed(() => this.appointments().filter(a => a.status === 'Completed'));
  latestRecord = computed(() => this.records()[0] ?? null);

  profileCompletion = computed(() => {
    const p = this.patient();
    if (!p) return 25;
    let score = 20;
    if (p.phoneNumber) score += 20;
    if (p.bloodType && String(p.bloodType) !== '0' && String(p.bloodType) !== 'Unknown') score += 20;
    if (p.insuranceProvider) score += 20;
    if (p.emergencyContactPhone || p.allergies || p.chronicDiseases) score += 20;
    return score;
  });

  ngOnInit() {
    this.data.getPatientMe().subscribe({
      next: p => {
        this.patient.set(p);
        this.data.getMedicalRecords(p.id).subscribe(rs => this.records.set(rs || []));
      },
      error: () => {}
    });
    this.data.listAppointments(1, 100).subscribe({
      next: r => {
        this.appointments.set(r.items ?? []);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
    this.data.listSpecialties(1, 12).subscribe({
      next: r => this.specialties.set(r.items ?? []),
      error: () => {}
    });
  }

  greetingText(): string {
    const h = new Date().getHours();
    if (this.isAr()) {
      return h < 12 ? 'صباح الخير' : h < 18 ? 'مساء النور' : 'مساء الخير';
    }
    return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
  }

  todayLabel(): string {
    return new Date().toLocaleDateString(this.isAr() ? 'ar-EG' : 'en-US', {
      weekday: 'long', day: 'numeric', month: 'long'
    });
  }

  bloodTypeLabel(): string {
    const raw = this.patient()?.bloodType as unknown;
    const map: Record<string, string> = {
      '1': 'A+', 'APositive': 'A+',
      '2': 'A-', 'ANegative': 'A-',
      '3': 'B+', 'BPositive': 'B+',
      '4': 'B-', 'BNegative': 'B-',
      '5': 'AB+', 'ABPositive': 'AB+',
      '6': 'AB-', 'ABNegative': 'AB-',
      '7': 'O+', 'OPositive': 'O+',
      '8': 'O-', 'ONegative': 'O-'
    };
    return map[String(raw ?? '')] || '—';
  }

  relativeDayLabel(iso: string): string {
    const d = new Date(iso);
    const now = new Date();
    const diffDays = Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
      - new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()) / 86400000);
    if (diffDays === 0) return this.isAr() ? 'اليوم' : 'Today';
    if (diffDays === 1) return this.isAr() ? 'غداً' : 'Tomorrow';
    if (diffDays > 1) return this.isAr() ? `خلال ${diffDays} أيام` : `In ${diffDays} days`;
    return this.formatFullDate(iso);
  }

  openChat(a: AppointmentDto) {
    this.dialog.open(AppointmentChatDialogComponent, {
      data: { appointment: a },
      width: '520px',
      maxWidth: '95vw',
      panelClass: '!p-0'
    });
  }

  initials(name: string): string {
    return (name || '?').split(' ').filter(Boolean).map(x => x[0]).join('').slice(0, 2).toUpperCase();
  }

  passStatusClass(status: string): string {
    switch (status) {
      case 'Pending': return 'bg-amber-400/20 text-amber-200 border border-amber-300/30';
      case 'Confirmed': case 'CheckedIn': case 'InProgress': return 'bg-emerald-400/20 text-emerald-200 border border-emerald-300/30';
      default: return 'bg-white/15 text-white border border-white/20';
    }
  }

  statusBadge(status: string): string {
    switch (status) {
      case 'Pending': return 'badge-warning';
      case 'Confirmed': case 'CheckedIn': case 'InProgress': return 'badge-info';
      case 'Completed': return 'badge-success';
      case 'Cancelled': case 'NoShow': return 'badge-danger';
      default: return 'badge-muted';
    }
  }

  formatMonth(iso: string) {
    return new Date(iso).toLocaleDateString(this.isAr() ? 'ar-EG' : 'en-US', { month: 'short' });
  }

  formatDay(iso: string) {
    return new Date(iso).getDate();
  }

  formatFullDate(iso: string) {
    return new Date(iso).toLocaleDateString(this.isAr() ? 'ar-EG' : 'en-US', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  formatTime(iso: string) {
    return new Date(iso).toLocaleTimeString(this.isAr() ? 'ar-EG' : 'en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
  }
}
