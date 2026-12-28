import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { DataService } from '../../core/services/data.service';
import { LanguageService } from '../../core/services/language.service';
import {
  AppointmentDto,
  ClinicDto,
  DayAvailabilityDto,
  DoctorDto,
  PaymentMethod,
  SpecialtyDto,
  TimeSlotDto
} from '../../core/models';

const REASON_MAX = 500;
const NOTES_MAX = 2000;

@Component({
  selector: 'app-book-appointment',
  standalone: true,
  imports: [CommonModule, FormsModule, DecimalPipe, MatIconModule, MatButtonModule, RouterLink, TranslateModule],
  template: `
    <!-- Page Header -->
    <div class="page-header">
      <div>
        <h1 class="page-title">{{ 'APPOINTMENT.BOOK_TITLE' | translate }}</h1>
        <p class="page-subtitle">{{ 'APPOINTMENT.BOOK_SUBTITLE' | translate }}</p>
      </div>
      <a routerLink="/patient/appointments" class="btn-secondary btn-sm">
        <mat-icon class="!text-[18px]">calendar_month</mat-icon>
        <span>{{ 'NAV.APPOINTMENTS' | translate }}</span>
      </a>
    </div>

    <!-- Stepper (hidden on confirmation screen) -->
    <div *ngIf="!booked()" class="mb-6">
      <div class="card p-4 sm:p-5">
        <div class="flex items-center justify-between max-w-2xl mx-auto">
          <ng-container *ngFor="let st of steps; let i = index; let last = last">
            <button type="button"
                    (click)="goToStep(st.num)"
                    [disabled]="step() <= st.num"
                    class="flex flex-col items-center gap-1.5 group disabled:cursor-default min-w-[64px]">
              <div class="w-10 h-10 rounded-2xl flex items-center justify-center text-sm font-bold transition-all duration-200"
                   [ngClass]="step() > st.num
                     ? 'bg-emerald-500 text-white shadow-sm group-hover:scale-105'
                     : step() === st.num
                       ? 'bg-gradient-to-br from-[#0A4D68] to-[#0D9488] text-white shadow-md ring-4 ring-primary-100 dark:ring-primary-900/40'
                       : 'bg-surface-100 dark:bg-surface-800 text-surface-400'">
                <mat-icon *ngIf="step() > st.num" class="!text-[18px]">check</mat-icon>
                <mat-icon *ngIf="step() <= st.num" class="!text-[18px]">{{ st.icon }}</mat-icon>
              </div>
              <span class="text-[11px] font-semibold text-center leading-tight"
                    [ngClass]="step() >= st.num ? 'text-surface-900 dark:text-white' : 'text-surface-400'">
                {{ st.labelKey | translate }}
              </span>
            </button>
            <div *ngIf="!last" class="flex-1 h-0.5 mx-2 -mt-5 rounded-full transition-colors"
                 [ngClass]="step() > st.num ? 'bg-emerald-500' : 'bg-surface-200 dark:bg-surface-700'"></div>
          </ng-container>
        </div>

        <!-- Active Selection Breadcrumb Pills -->
        <div *ngIf="step() > 1 && (selectedSpecialty || selectedDoctor || selectedClinic || selectedSlot)"
             class="mt-4 pt-3 border-t border-surface-100 dark:border-surface-800 flex flex-wrap items-center justify-center gap-2 text-xs">
          <button *ngIf="selectedSpecialty" type="button" (click)="goToStep(1)"
                  class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-50 dark:bg-surface-800 border border-surface-200 dark:border-surface-700 hover:border-primary-400">
            <mat-icon class="!text-[14px] text-primary-600">category</mat-icon>
            <span class="font-medium">{{ localizedName(selectedSpecialty) }}</span>
          </button>
          <button *ngIf="selectedDoctor" type="button" (click)="goToStep(2)"
                  class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-50 dark:bg-surface-800 border border-surface-200 dark:border-surface-700 hover:border-primary-400">
            <mat-icon class="!text-[14px] text-primary-600">person</mat-icon>
            <span class="font-semibold">{{ selectedDoctor.fullName }}</span>
          </button>
          <button *ngIf="selectedClinic" type="button" (click)="goToStep(3)"
                  class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-50 dark:bg-surface-800 border border-surface-200 dark:border-surface-700 hover:border-primary-400">
            <mat-icon class="!text-[14px] text-emerald-600">local_hospital</mat-icon>
            <span class="font-medium">{{ localizedName(selectedClinic) }}</span>
          </button>
          <button *ngIf="selectedSlot" type="button" (click)="goToStep(3)"
                  class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-50 dark:bg-primary-900/30 border border-primary-200 dark:border-primary-700 text-primary-700 dark:text-primary-300">
            <mat-icon class="!text-[14px]">schedule</mat-icon>
            <span class="font-semibold">{{ formatDateShort(selectedSlot.start) }} · {{ formatTime(selectedSlot.start) }}</span>
          </button>
        </div>
      </div>
    </div>

    <!-- ═══════════════ STEP 1: Choose Specialty ═══════════════ -->
    <div *ngIf="!booked() && step() === 1" class="card p-6 animate-fade-in">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div>
          <h2 class="text-lg font-bold text-surface-900 dark:text-white">{{ 'DOCTORS.SPECIALTY' | translate }}</h2>
          <p class="text-xs text-surface-500 dark:text-surface-400">Select a medical specialty or browse all available doctors</p>
        </div>
        <div class="flex items-center gap-2">
          <div class="relative flex-1 sm:w-64">
            <mat-icon class="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-surface-400 !text-[18px]">search</mat-icon>
            <input [(ngModel)]="specialtySearch" type="text" class="input ps-9 !py-2 text-sm" placeholder="Search specialty...">
          </div>
          <button type="button" (click)="browseAllDoctors()" class="btn-secondary btn-sm whitespace-nowrap">
            {{ 'COMMON.ALL' | translate }}
          </button>
        </div>
      </div>

      <div *ngIf="loadingSpecialties()" class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        <div *ngFor="let i of [1,2,3,4,5,6,7,8]" class="skeleton h-28 rounded-2xl"></div>
      </div>

      <div *ngIf="!loadingSpecialties() && filteredSpecialties().length === 0" class="empty-state py-12">
        <mat-icon class="icon">search_off</mat-icon>
        <p>{{ 'COMMON.NO_DATA' | translate }}</p>
      </div>

      <div *ngIf="!loadingSpecialties() && filteredSpecialties().length > 0"
           class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        <button *ngFor="let s of filteredSpecialties()" type="button" (click)="pickSpecialty(s)"
                class="card-interactive p-4 text-start group transition-all hover:border-primary-400 hover:shadow-md"
                [ngClass]="specialtyId === s.id ? 'border-primary-500 bg-primary-50/70 dark:bg-primary-900/30' : ''">
          <div class="w-11 h-11 rounded-2xl bg-gradient-to-br from-primary-50 to-teal-50 dark:from-primary-900/40 dark:to-teal-900/40 text-primary-600 dark:text-primary-400 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
            <mat-icon>medical_services</mat-icon>
          </div>
          <div class="font-bold text-sm text-surface-900 dark:text-white leading-snug">{{ localizedName(s) }}</div>
          <div class="text-xs text-surface-500 dark:text-surface-400 mt-1 flex items-center gap-1">
            <mat-icon class="!text-[13px]">stethoscope</mat-icon>
            <span>{{ s.doctorsCount }} {{ 'NAV.DOCTORS' | translate }}</span>
          </div>
        </button>
      </div>
    </div>

    <!-- ═══════════════ STEP 2: Choose Doctor ═══════════════ -->
    <div *ngIf="!booked() && step() === 2" class="card p-6 animate-fade-in">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div>
          <h2 class="text-lg font-bold text-surface-900 dark:text-white">{{ 'APPOINTMENT.SELECT_DOCTOR' | translate }}</h2>
          <p class="text-xs text-surface-500 dark:text-surface-400">
            {{ filteredDoctors().length }} {{ 'NAV.DOCTORS' | translate }}
          </p>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <div class="relative flex-1 sm:w-56">
            <mat-icon class="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-surface-400 !text-[18px]">search</mat-icon>
            <input [(ngModel)]="doctorSearch" type="text" class="input ps-9 !py-2 text-sm" placeholder="Search doctor name...">
          </div>
          <select [(ngModel)]="doctorSort" class="input !w-auto !py-2 text-sm">
            <option value="rating">Top Rated</option>
            <option value="fee">Lowest Fee</option>
            <option value="exp">Most Experienced</option>
          </select>
          <button type="button" class="btn-secondary btn-sm" (click)="step.set(1)">
            <mat-icon class="!text-[16px]">arrow_back</mat-icon>
            {{ 'COMMON.PREVIOUS' | translate }}
          </button>
        </div>
      </div>

      <div *ngIf="loadingDoctors()" class="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div *ngFor="let i of [1,2,3]" class="skeleton h-40 rounded-2xl"></div>
      </div>

      <div *ngIf="!loadingDoctors() && filteredDoctors().length === 0" class="empty-state py-12">
        <mat-icon class="icon">person_search</mat-icon>
        <p class="text-surface-500">{{ 'COMMON.NO_DATA' | translate }}</p>
      </div>

      <div *ngIf="!loadingDoctors() && filteredDoctors().length > 0" class="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <button *ngFor="let d of filteredDoctors()" type="button" (click)="pickDoctor(d)"
                class="card-interactive p-5 text-start flex flex-col justify-between gap-4 hover:border-primary-400 hover:shadow-md transition-all"
                [ngClass]="doctorId === d.id ? 'border-primary-500 bg-primary-50/60 dark:bg-primary-900/20' : ''">
          <div class="flex items-start gap-3.5">
            <div class="w-13 h-13 rounded-2xl bg-gradient-to-br from-[#0A4D68] to-[#0D9488] text-white flex items-center justify-center font-bold text-base shrink-0 shadow-sm w-12 h-12">
              {{ initials(d.fullName) }}
            </div>
            <div class="min-w-0 flex-1">
              <div class="font-bold text-surface-900 dark:text-white truncate">{{ d.fullName }}</div>
              <div class="text-xs text-primary-600 dark:text-primary-400 font-medium mt-0.5">{{ d.specialtyName }}</div>
              <div class="flex items-center gap-3 mt-2 text-xs text-surface-500 dark:text-surface-400">
                <span class="flex items-center gap-0.5 text-amber-600 dark:text-amber-400 font-semibold">
                  <mat-icon class="!text-[14px]">star</mat-icon>
                  {{ d.rating ? (d.rating | number:'1.1-1') : 'New' }}
                  <span *ngIf="d.totalReviews" class="text-surface-400 font-normal">({{ d.totalReviews }})</span>
                </span>
                <span class="flex items-center gap-0.5">
                  <mat-icon class="!text-[14px]">work_history</mat-icon>
                  {{ d.yearsOfExperience }}y
                </span>
              </div>
            </div>
          </div>

          <div class="pt-3 border-t border-surface-100 dark:border-surface-800 flex items-center justify-between">
            <div class="text-sm font-bold text-emerald-600 dark:text-emerald-400">
              {{ d.defaultConsultationFee ? (d.defaultConsultationFee | number:'1.0-0') + ' ' + ('COMMON.CURRENCY' | translate) : '—' }}
            </div>
            <span class="text-xs font-semibold text-primary-600 dark:text-primary-400 inline-flex items-center gap-1">
              Select <mat-icon class="!text-[15px] rtl:rotate-180">arrow_forward</mat-icon>
            </span>
          </div>
        </button>
      </div>
    </div>

    <!-- ═══════════════ STEP 3: Clinic, Smart Calendar & Time Slots ═══════════════ -->
    <div *ngIf="!booked() && step() === 3" class="space-y-5 animate-fade-in">
      <!-- Clinic Selector -->
      <div class="card p-6">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-lg font-bold text-surface-900 dark:text-white">{{ 'APPOINTMENT.SELECT_CLINIC' | translate }}</h2>
          <button type="button" class="btn-secondary btn-sm" (click)="step.set(2)">
            <mat-icon class="!text-[16px]">arrow_back</mat-icon>
            {{ 'COMMON.PREVIOUS' | translate }}
          </button>
        </div>

        <div *ngIf="loadingClinics()" class="grid sm:grid-cols-2 gap-3">
          <div class="skeleton h-20 rounded-2xl"></div>
          <div class="skeleton h-20 rounded-2xl"></div>
        </div>

        <div *ngIf="!loadingClinics() && clinics().length === 0" class="empty-state py-8">
          <mat-icon class="icon">local_hospital</mat-icon>
          <p class="text-sm text-surface-500">This doctor is not assigned to an active clinic yet.</p>
        </div>

        <div *ngIf="!loadingClinics() && clinics().length > 0" class="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <button *ngFor="let c of clinics()" type="button" (click)="pickClinic(c)"
                  class="card-interactive p-4 text-start flex items-center gap-3 transition-all"
                  [ngClass]="clinicId === c.id
                    ? 'border-primary-500 bg-primary-50/70 dark:bg-primary-900/30 ring-1 ring-primary-500'
                    : ''">
            <div class="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <mat-icon>local_hospital</mat-icon>
            </div>
            <div class="min-w-0 flex-1">
              <div class="font-bold text-sm text-surface-900 dark:text-white truncate">{{ localizedName(c) }}</div>
              <div class="text-xs text-surface-500 dark:text-surface-400 truncate">{{ c.city || c.address || 'Clinic' }}</div>
            </div>
            <mat-icon *ngIf="clinicId === c.id" class="text-primary-600 !text-[20px]">check_circle</mat-icon>
          </button>
        </div>
      </div>

      <!-- Smart 14-Day Calendar & Grouped Time Slots -->
      <div *ngIf="clinicId" class="card p-6">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h3 class="text-base font-bold text-surface-900 dark:text-white">{{ 'DOCTORS.PICK_DATE' | translate }}</h3>
            <p class="text-xs text-surface-500 dark:text-surface-400">Green badge shows available appointment slots per day</p>
          </div>
          <div class="flex items-center gap-2">
            <input type="date" [(ngModel)]="date" (change)="onManualDateChange()" [min]="todayDate"
                   class="input !w-auto !py-1.5 text-xs">
          </div>
        </div>

        <!-- 14-day horizontal strip -->
        <div *ngIf="loadingCalendar()" class="flex gap-2.5 overflow-x-auto pb-2 mb-5">
          <div *ngFor="let i of [1,2,3,4,5,6,7]" class="skeleton w-[76px] h-24 rounded-2xl shrink-0"></div>
        </div>

        <div *ngIf="!loadingCalendar() && calendar().length > 0" class="flex gap-2.5 overflow-x-auto pb-2 mb-6">
          <button *ngFor="let day of calendar()" type="button"
                  (click)="pickCalendarDay(day)"
                  [disabled]="day.availableSlots === 0"
                  class="flex flex-col items-center justify-between min-w-[78px] py-3 px-2 rounded-2xl border transition-all shrink-0"
                  [ngClass]="date === day.date
                    ? 'bg-gradient-to-b from-[#0A4D68] to-[#0D9488] text-white border-transparent shadow-md scale-[1.02]'
                    : day.availableSlots > 0
                      ? 'bg-white dark:bg-surface-800 border-surface-200 dark:border-surface-700 hover:border-primary-400 cursor-pointer'
                      : 'bg-surface-50 dark:bg-surface-900 border-surface-100 dark:border-surface-800 opacity-45 cursor-not-allowed'">
            <span class="text-[10px] uppercase tracking-wider font-semibold opacity-80">
              {{ day.date === todayDate ? 'Today' : formatWeekday(day.date) }}
            </span>
            <span class="text-xl font-extrabold my-0.5">{{ formatDayNum(day.date) }}</span>
            <span class="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                  [ngClass]="date === day.date
                    ? 'bg-white/20 text-white'
                    : day.availableSlots > 0
                      ? 'bg-emerald-50 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300'
                      : day.isTimeOff
                        ? 'bg-red-50 text-red-500'
                        : 'text-surface-400'">
              {{ day.availableSlots > 0 ? (day.availableSlots + ' open') : (day.isTimeOff ? 'Off' : 'Full') }}
            </span>
          </button>
        </div>

        <!-- Slots Section -->
        <div class="pt-4 border-t border-surface-100 dark:border-surface-800">
          <div class="flex items-center justify-between mb-4">
            <h4 class="text-sm font-bold text-surface-900 dark:text-white flex items-center gap-2">
              <mat-icon class="!text-[18px] text-primary-600">schedule</mat-icon>
              <span>{{ 'DOCTORS.AVAILABLE_SLOTS' | translate }} · {{ date }}</span>
            </h4>
            <span *ngIf="!loadingSlots()" class="badge badge-info text-xs">
              {{ availableSlotsCount() }} available
            </span>
          </div>

          <div *ngIf="loadingSlots()" class="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 gap-2.5">
            <div *ngFor="let i of [1,2,3,4,5,6]" class="skeleton h-11 rounded-xl"></div>
          </div>

          <div *ngIf="!loadingSlots() && slots().length === 0" class="empty-state py-10 rounded-2xl bg-surface-50 dark:bg-surface-800/40">
            <mat-icon class="icon">event_busy</mat-icon>
            <p class="text-sm text-surface-500">{{ 'DOCTORS.NO_SLOTS' | translate }}</p>
            <p class="text-xs text-surface-400 mt-1">Pick another highlighted day from the calendar above.</p>
          </div>

          <!-- Grouped Morning / Afternoon / Evening -->
          <div *ngIf="!loadingSlots() && slots().length > 0" class="space-y-5">
            <div *ngFor="let group of slotGroups()">
              <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-surface-500 dark:text-surface-400 mb-2.5">
                <mat-icon class="!text-[16px]">{{ group.icon }}</mat-icon>
                <span>{{ group.label }}</span>
              </div>
              <div class="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
                <button *ngFor="let s of group.slots" type="button"
                        (click)="pickSlot(s)"
                        [disabled]="!s.isAvailable"
                        class="py-2.5 px-3 rounded-xl border text-sm font-semibold transition-all active:scale-[0.97]"
                        [ngClass]="selectedSlot?.start === s.start && s.isAvailable
                          ? 'bg-primary-600 text-white border-primary-600 shadow-md'
                          : s.isAvailable
                            ? 'bg-white dark:bg-surface-800 text-surface-800 dark:text-surface-100 border-surface-200 dark:border-surface-700 hover:border-primary-500 hover:bg-primary-50/60 dark:hover:bg-primary-900/20'
                            : 'bg-surface-50 dark:bg-surface-900 text-surface-400 line-through border-surface-100 dark:border-surface-800 opacity-50 cursor-not-allowed'">
                  {{ formatTime(s.start) }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- ═══════════════ STEP 4: Visit Details & Confirmation ═══════════════ -->
    <div *ngIf="!booked() && step() === 4" class="grid lg:grid-cols-3 gap-6 animate-fade-in">
      <!-- Left: Visit Form -->
      <div class="lg:col-span-2 space-y-5">
        <div class="card p-6">
          <div class="flex items-center justify-between mb-5">
            <h2 class="text-lg font-bold text-surface-900 dark:text-white">Visit Details</h2>
            <button type="button" class="btn-secondary btn-sm" (click)="step.set(3)">
              <mat-icon class="!text-[16px]">arrow_back</mat-icon>
              {{ 'COMMON.PREVIOUS' | translate }}
            </button>
          </div>

          <!-- Visit Mode: In-Clinic vs Telemedicine -->
          <label class="label mb-2">Consultation Mode</label>
          <div class="grid sm:grid-cols-2 gap-3 mb-6">
            <button type="button" (click)="isTelemedicine = false"
                    class="p-4 rounded-2xl border-2 text-start flex items-start gap-3 transition-all"
                    [ngClass]="!isTelemedicine
                      ? 'border-primary-600 bg-primary-50/60 dark:bg-primary-900/25 shadow-sm'
                      : 'border-surface-200 dark:border-surface-700 hover:border-surface-300'">
              <div class="w-10 h-10 rounded-xl bg-primary-100 dark:bg-primary-900/40 text-primary-600 flex items-center justify-center shrink-0">
                <mat-icon>local_hospital</mat-icon>
              </div>
              <div>
                <div class="font-bold text-sm text-surface-900 dark:text-white">In-Clinic Visit</div>
                <div class="text-xs text-surface-500 mt-0.5">Visit the doctor in person at the clinic</div>
              </div>
            </button>

            <button type="button" (click)="isTelemedicine = true"
                    class="p-4 rounded-2xl border-2 text-start flex items-start gap-3 transition-all"
                    [ngClass]="isTelemedicine
                      ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/40 shadow-sm'
                      : 'border-surface-200 dark:border-surface-700 hover:border-surface-300'">
              <div class="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 flex items-center justify-center shrink-0">
                <mat-icon>videocam</mat-icon>
              </div>
              <div>
                <div class="font-bold text-sm text-surface-900 dark:text-white">Video Consultation</div>
                <div class="text-xs text-surface-500 mt-0.5">Online video room link generated instantly</div>
              </div>
            </button>
          </div>

          <!-- Quick Reason Chips -->
          <div class="mb-4">
            <label class="label">{{ 'APPOINTMENT.REASON' | translate }}</label>
            <div class="flex flex-wrap gap-2 mb-2.5">
              <button *ngFor="let chip of quickReasons" type="button" (click)="reason = chip"
                      class="px-3 py-1 rounded-full text-xs font-medium border transition-colors"
                      [ngClass]="reason === chip
                        ? 'bg-primary-600 text-white border-primary-600'
                        : 'bg-surface-50 dark:bg-surface-800 text-surface-600 dark:text-surface-300 border-surface-200 dark:border-surface-700 hover:border-primary-400'">
                {{ chip }}
              </button>
            </div>
            <textarea [(ngModel)]="reason" [maxlength]="REASON_MAX" rows="2" class="input"
                      [placeholder]="'APPOINTMENT.REASON_PLACEHOLDER' | translate"></textarea>
          </div>

          <!-- Additional Notes -->
          <div class="mb-5">
            <label class="label">{{ 'APPOINTMENT.NOTES' | translate }}</label>
            <textarea [(ngModel)]="notes" [maxlength]="NOTES_MAX" rows="2" class="input"
                      placeholder="Allergies, current symptoms, or questions for the doctor..."></textarea>
          </div>

          <!-- Payment Preference -->
          <div>
            <label class="label">{{ 'APPOINTMENT.PAYMENT_TITLE' | translate }}</label>
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <button *ngFor="let opt of paymentOptions" type="button" (click)="paymentMethod.set(opt.id)"
                      class="p-3 rounded-xl border-2 text-center transition-all"
                      [ngClass]="paymentMethod() === opt.id
                        ? 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-900/30'
                        : 'border-surface-200 dark:border-surface-700 hover:border-surface-300'">
                <mat-icon [ngClass]="paymentMethod() === opt.id ? 'text-emerald-600' : 'text-surface-400'">{{ opt.icon }}</mat-icon>
                <div class="text-xs font-semibold mt-1 text-surface-800 dark:text-surface-200">{{ opt.label }}</div>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Right: Sticky Booking Summary -->
      <div class="lg:col-span-1">
        <div class="card p-6 sticky top-20 space-y-4">
          <h3 class="text-base font-bold text-surface-900 dark:text-white flex items-center gap-2">
            <mat-icon class="text-primary-600">receipt_long</mat-icon>
            Booking Summary
          </h3>

          <div class="space-y-3 text-sm pt-2 border-t border-surface-100 dark:border-surface-800">
            <div class="flex items-start justify-between gap-2">
              <span class="text-surface-500">Doctor</span>
              <span class="font-semibold text-end text-surface-900 dark:text-white">{{ selectedDoctor?.fullName }}</span>
            </div>
            <div class="flex items-start justify-between gap-2">
              <span class="text-surface-500">Clinic</span>
              <span class="font-medium text-end text-surface-800 dark:text-surface-200">{{ selectedClinic ? localizedName(selectedClinic) : '' }}</span>
            </div>
            <div class="flex items-start justify-between gap-2">
              <span class="text-surface-500">Date &amp; Time</span>
              <span class="font-semibold text-end text-primary-700 dark:text-primary-300">
                {{ selectedSlot ? (formatDateShort(selectedSlot.start) + ' · ' + formatTime(selectedSlot.start)) : '' }}
              </span>
            </div>
            <div class="flex items-start justify-between gap-2">
              <span class="text-surface-500">Mode</span>
              <span class="badge" [ngClass]="isTelemedicine ? 'bg-indigo-100 text-indigo-700' : 'badge-info'">
                {{ isTelemedicine ? 'Video Consultation' : 'In-Clinic' }}
              </span>
            </div>
            <div class="pt-3 border-t border-surface-100 dark:border-surface-800 flex items-center justify-between">
              <span class="font-semibold text-surface-700 dark:text-surface-300">Consultation Fee</span>
              <span class="text-xl font-extrabold text-emerald-600 dark:text-emerald-400">
                {{ consultationFee() | number:'1.0-0' }} {{ 'COMMON.CURRENCY' | translate }}
              </span>
            </div>
          </div>

          <div *ngIf="error()" class="error-box text-xs">{{ error() }}</div>

          <button type="button" (click)="submitBooking()" [disabled]="loading()"
                  class="btn-primary w-full !py-3.5 text-base shadow-md">
            <span *ngIf="loading()" class="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
            <ng-container *ngIf="!loading()">
              <mat-icon>check_circle</mat-icon>
              <span>Confirm Appointment</span>
            </ng-container>
          </button>
          <p class="text-[11px] text-center text-surface-400">
            You can reschedule or cancel anytime from My Appointments.
          </p>
        </div>
      </div>
    </div>

    <!-- ═══════════════ SUCCESS CONFIRMATION TICKET ═══════════════ -->
    <div *ngIf="booked() as appt" class="max-w-xl mx-auto animate-scale-in">
      <div class="card overflow-hidden shadow-soft-xl">
        <div class="bg-gradient-to-r from-[#0A4D68] via-[#0B667A] to-[#0D8A82] p-7 text-center text-white">
          <div class="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-sm mx-auto flex items-center justify-center mb-3">
            <mat-icon class="!text-4xl">check_circle</mat-icon>
          </div>
          <h2 class="text-2xl font-extrabold">{{ 'APPOINTMENT.BOOKED' | translate }}</h2>
          <p class="text-sm text-emerald-100 mt-1">Your appointment request has been registered successfully</p>

          <div class="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/15 border border-white/25">
            <span class="text-xs opacity-80">Code:</span>
            <span class="font-mono font-extrabold tracking-widest text-base">{{ appt.confirmationCode }}</span>
            <button type="button" (click)="copyCode(appt.confirmationCode)" class="hover:opacity-80" title="Copy code">
              <mat-icon class="!text-[16px]">content_copy</mat-icon>
            </button>
          </div>
        </div>

        <div class="p-6 space-y-3 text-sm">
          <div class="flex justify-between py-2 border-b border-surface-100 dark:border-surface-800">
            <span class="text-surface-500">Doctor</span>
            <span class="font-bold text-surface-900 dark:text-white">{{ appt.doctorName }}</span>
          </div>
          <div class="flex justify-between py-2 border-b border-surface-100 dark:border-surface-800">
            <span class="text-surface-500">Clinic</span>
            <span class="font-medium text-surface-800 dark:text-surface-200">{{ appt.clinicName }}</span>
          </div>
          <div class="flex justify-between py-2 border-b border-surface-100 dark:border-surface-800">
            <span class="text-surface-500">Date &amp; Time</span>
            <span class="font-bold text-primary-700 dark:text-primary-300">
              {{ formatDateShort(appt.scheduledStart) }} · {{ formatTime(appt.scheduledStart) }}
            </span>
          </div>
          <div *ngIf="appt.isTelemedicine && appt.telemedicineUrl" class="p-3.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 flex items-center justify-between gap-2">
            <div class="flex items-center gap-2 text-indigo-800 dark:text-indigo-200 font-semibold text-xs">
              <mat-icon class="!text-[18px]">videocam</mat-icon>
              <span>Video Consultation Ready</span>
            </div>
            <a [href]="appt.telemedicineUrl" target="_blank" rel="noopener" class="btn-primary btn-sm !py-1.5 !px-3 text-xs">
              Open Room
            </a>
          </div>

          <div class="grid sm:grid-cols-2 gap-3 pt-4">
            <button type="button" (click)="downloadIcs(appt)" class="btn-secondary justify-center">
              <mat-icon class="!text-[18px]">event_available</mat-icon>
              Add to Calendar (.ics)
            </button>
            <a routerLink="/patient/appointments" class="btn-primary justify-center">
              <mat-icon class="!text-[18px]">calendar_month</mat-icon>
              {{ 'NAV.APPOINTMENTS' | translate }}
            </a>
          </div>
          <button type="button" (click)="resetFlow()" class="w-full text-center text-xs font-semibold text-primary-600 hover:underline pt-2">
            + Book Another Appointment
          </button>
        </div>
      </div>
    </div>
  `
})
export class BookAppointmentComponent implements OnInit {
  private data = inject(DataService);
  private route = inject(ActivatedRoute);
  private snack = inject(MatSnackBar);
  private translate = inject(TranslateService);
  private lang = inject(LanguageService);

  readonly REASON_MAX = REASON_MAX;
  readonly NOTES_MAX = NOTES_MAX;

  readonly steps = [
    { num: 1, icon: 'category', labelKey: 'DOCTORS.SPECIALTY' },
    { num: 2, icon: 'stethoscope', labelKey: 'APPOINTMENT.SELECT_DOCTOR' },
    { num: 3, icon: 'calendar_month', labelKey: 'DOCTORS.PICK_DATE' },
    { num: 4, icon: 'fact_check', labelKey: 'COMMON.CONFIRM' }
  ];

  readonly quickReasons = [
    'Routine Checkup',
    'Follow-up Visit',
    'New Symptoms',
    'Lab / X-Ray Review',
    'Prescription Renewal'
  ];

  readonly paymentOptions: { id: PaymentMethod; icon: string; label: string }[] = [
    { id: 1, icon: 'payments', label: 'Cash at Clinic' },
    { id: 2, icon: 'credit_card', label: 'Card (POS)' },
    { id: 3, icon: 'phone_android', label: 'Vodafone Cash' },
    { id: 4, icon: 'bolt', label: 'InstaPay' }
  ];

  step = signal<1 | 2 | 3 | 4>(1);
  loadingSpecialties = signal(true);
  loadingDoctors = signal(false);
  loadingClinics = signal(false);
  loadingCalendar = signal(false);
  loadingSlots = signal(false);
  loading = signal(false);

  specialties = signal<SpecialtyDto[]>([]);
  doctors = signal<DoctorDto[]>([]);
  clinics = signal<ClinicDto[]>([]);
  calendar = signal<DayAvailabilityDto[]>([]);
  slots = signal<TimeSlotDto[]>([]);

  specialtySearch = '';
  doctorSearch = '';
  doctorSort: 'rating' | 'fee' | 'exp' = 'rating';

  specialtyId: number | null = null;
  selectedSpecialty: SpecialtyDto | null = null;
  doctorId: number | null = null;
  selectedDoctor: DoctorDto | null = null;
  clinicId: number | null = null;
  selectedClinic: ClinicDto | null = null;

  todayDate = new Date().toISOString().slice(0, 10);
  date = this.todayDate;
  selectedSlot: TimeSlotDto | null = null;

  isTelemedicine = false;
  reason = '';
  notes = '';
  paymentMethod = signal<PaymentMethod>(1);

  error = signal<string | null>(null);
  booked = signal<AppointmentDto | null>(null);

  filteredSpecialties = computed(() => {
    const q = this.specialtySearch.trim().toLowerCase();
    const list = this.specialties();
    if (!q) return list;
    return list.filter(s =>
      s.name.toLowerCase().includes(q) || (s.nameAr ?? '').toLowerCase().includes(q));
  });

  filteredDoctors = computed(() => {
    const q = this.doctorSearch.trim().toLowerCase();
    let list = [...this.doctors()];
    if (q) {
      list = list.filter(d =>
        d.fullName.toLowerCase().includes(q) || d.specialtyName.toLowerCase().includes(q));
    }
    if (this.doctorSort === 'rating') list.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
    if (this.doctorSort === 'fee') list.sort((a, b) => (a.defaultConsultationFee ?? 999999) - (b.defaultConsultationFee ?? 999999));
    if (this.doctorSort === 'exp') list.sort((a, b) => (b.yearsOfExperience ?? 0) - (a.yearsOfExperience ?? 0));
    return list;
  });

  availableSlotsCount = computed(() => this.slots().filter(s => s.isAvailable).length);

  slotGroups = computed(() => {
    const all = this.slots();
    const morning: TimeSlotDto[] = [];
    const afternoon: TimeSlotDto[] = [];
    const evening: TimeSlotDto[] = [];

    for (const s of all) {
      const hour = new Date(s.start).getHours();
      if (hour < 12) morning.push(s);
      else if (hour < 17) afternoon.push(s);
      else evening.push(s);
    }

    const groups: { label: string; icon: string; slots: TimeSlotDto[] }[] = [];
    if (morning.length) groups.push({ label: 'Morning', icon: 'wb_sunny', slots: morning });
    if (afternoon.length) groups.push({ label: 'Afternoon', icon: 'light_mode', slots: afternoon });
    if (evening.length) groups.push({ label: 'Evening', icon: 'nights_stay', slots: evening });
    return groups;
  });

  consultationFee = () => this.selectedDoctor?.defaultConsultationFee ?? 0;

  ngOnInit() {
    this.data.listSpecialties(1, 100).subscribe({
      next: r => { this.specialties.set(r.items ?? []); this.loadingSpecialties.set(false); },
      error: () => this.loadingSpecialties.set(false)
    });

    const presetDoctorId = this.route.snapshot.queryParamMap.get('doctorId');
    if (presetDoctorId && +presetDoctorId > 0) {
      this.data.getDoctor(+presetDoctorId).subscribe({
        next: d => {
          this.selectedDoctor = d;
          this.doctorId = d.id;
          this.specialtyId = d.specialtyId;
          this.loadDoctorClinics();
          this.step.set(3);
        },
        error: () => {}
      });
    }
  }

  localizedName(item: { name: string; nameAr?: string | null }): string {
    return this.lang.currentLang() === 'ar' && item.nameAr ? item.nameAr : item.name;
  }

  goToStep(n: number) {
    if (n < this.step()) this.step.set(n as 1 | 2 | 3 | 4);
  }

  pickSpecialty(s: SpecialtyDto) {
    this.specialtyId = s.id;
    this.selectedSpecialty = s;
    this.loadDoctors(s.id);
    this.step.set(2);
  }

  browseAllDoctors() {
    this.specialtyId = null;
    this.selectedSpecialty = null;
    this.loadDoctors(undefined);
    this.step.set(2);
  }

  private loadDoctors(specialtyId?: number) {
    this.loadingDoctors.set(true);
    this.data.listDoctors(1, 100, specialtyId, undefined, true).subscribe({
      next: r => { this.doctors.set(r.items ?? []); this.loadingDoctors.set(false); },
      error: () => this.loadingDoctors.set(false)
    });
  }

  pickDoctor(d: DoctorDto) {
    this.doctorId = d.id;
    this.selectedDoctor = d;
    this.clinicId = null;
    this.selectedClinic = null;
    this.selectedSlot = null;
    this.calendar.set([]);
    this.slots.set([]);
    this.step.set(3);
    this.loadDoctorClinics();
  }

  private loadDoctorClinics() {
    if (!this.doctorId) return;
    this.loadingClinics.set(true);
    this.data.getDoctorClinics(this.doctorId).subscribe({
      next: list => {
        this.clinics.set(list ?? []);
        this.loadingClinics.set(false);
        // Auto-select if only 1 clinic (eliminates unnecessary click!)
        if (list && list.length === 1) {
          this.pickClinic(list[0]);
        }
      },
      error: () => this.loadingClinics.set(false)
    });
  }

  pickClinic(c: ClinicDto) {
    this.clinicId = c.id;
    this.selectedClinic = c;
    this.selectedSlot = null;
    this.loadAvailabilityCalendar();
  }

  private loadAvailabilityCalendar() {
    if (!this.doctorId) return;
    this.loadingCalendar.set(true);
    this.data.getAvailabilityCalendar(this.doctorId, this.clinicId ?? undefined, 14).subscribe({
      next: days => {
        this.calendar.set(days ?? []);
        this.loadingCalendar.set(false);
        const firstOpen = days.find(d => d.availableSlots > 0);
        this.date = firstOpen ? firstOpen.date : this.todayDate;
        this.loadSlots();
      },
      error: () => {
        this.loadingCalendar.set(false);
        this.loadSlots();
      }
    });
  }

  pickCalendarDay(day: DayAvailabilityDto) {
    if (day.availableSlots === 0) return;
    this.date = day.date;
    this.selectedSlot = null;
    this.loadSlots();
  }

  onManualDateChange() {
    this.selectedSlot = null;
    this.loadSlots();
  }

  loadSlots() {
    if (!this.doctorId || !this.date) return;
    this.loadingSlots.set(true);
    this.data.getAvailableSlots(this.doctorId, this.date, this.clinicId ?? undefined).subscribe({
      next: s => { this.slots.set(s ?? []); this.loadingSlots.set(false); },
      error: () => { this.slots.set([]); this.loadingSlots.set(false); }
    });
  }

  pickSlot(s: TimeSlotDto) {
    if (!s.isAvailable) return;
    this.selectedSlot = s;
    this.error.set(null);
    this.step.set(4);
  }

  submitBooking() {
    if (!this.doctorId || !this.clinicId || !this.selectedSlot) return;
    this.loading.set(true);
    this.error.set(null);

    this.data.bookAppointment({
      doctorId: this.doctorId,
      clinicId: this.clinicId,
      scheduledStart: this.selectedSlot.start,
      reasonForVisit: this.reason.trim() || undefined,
      patientNotes: this.notes.trim() || undefined,
      paymentMethod: this.paymentMethod(),
      isTelemedicine: this.isTelemedicine
    }).subscribe({
      next: (res: any) => {
        this.loading.set(false);
        const appt: AppointmentDto = res?.data ?? res;
        this.booked.set(appt);
        this.snack.open(this.translate.instant('APPOINTMENT.BOOKED'), 'OK', { duration: 3000 });
      },
      error: err => {
        this.loading.set(false);
        this.error.set(err?.error?.message || err?.error?.title || 'Could not complete booking. Please try another slot.');
      }
    });
  }

  copyCode(code: string) {
    navigator.clipboard?.writeText(code).then(() => {
      this.snack.open('Confirmation code copied!', 'OK', { duration: 2000 });
    });
  }

  downloadIcs(appt: AppointmentDto) {
    const fmt = (iso: string) => new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Shefaa Smart Clinic//EN',
      'BEGIN:VEVENT',
      `UID:shefaa-${appt.id}@shefaa.local`,
      `DTSTAMP:${fmt(new Date().toISOString())}`,
      `DTSTART:${fmt(appt.scheduledStart)}`,
      `DTEND:${fmt(appt.scheduledEnd)}`,
      `SUMMARY:Appointment with ${appt.doctorName}`,
      `LOCATION:${appt.isTelemedicine && appt.telemedicineUrl ? appt.telemedicineUrl : appt.clinicName}`,
      `DESCRIPTION:Confirmation Code: ${appt.confirmationCode}`,
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    const blob = new Blob([lines], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `shefaa-appointment-${appt.confirmationCode}.ics`;
    a.click();
    URL.revokeObjectURL(url);
  }

  resetFlow() {
    this.booked.set(null);
    this.selectedSlot = null;
    this.reason = '';
    this.notes = '';
    this.isTelemedicine = false;
    this.step.set(1);
  }

  initials(name: string) {
    return name.split(' ').map(x => x[0]).join('').slice(0, 2).toUpperCase();
  }

  formatWeekday(isoDate: string) {
    return new Date(isoDate + 'T00:00:00Z').toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' });
  }

  formatDayNum(isoDate: string) {
    return new Date(isoDate + 'T00:00:00Z').getUTCDate();
  }

  formatDateShort(iso: string) {
    return new Date(iso).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  }

  formatTime(iso: string) {
    return new Date(iso).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
  }
}
