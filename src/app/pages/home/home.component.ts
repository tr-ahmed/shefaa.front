import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { TranslateModule } from '@ngx-translate/core';
import { DataService } from '../../core/services/data.service';
import { ClinicDto, DoctorDto, SpecialtyDto } from '../../core/models';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, MatIconModule, MatButtonModule, TranslateModule],
  template: `
    <!-- ═══════════════════════════════════════════════════════════════════ -->
    <!-- HERO SECTION                                                        -->
    <!-- ═══════════════════════════════════════════════════════════════════ -->
    <section class="relative overflow-hidden bg-gradient-to-b from-primary-50/80 via-white to-white dark:from-surface-950 dark:via-surface-900 dark:to-surface-950 border-b border-surface-100 dark:border-surface-800/80">
      <!-- Subtle decorative background blobs -->
      <div class="pointer-events-none absolute -top-24 -end-24 w-96 h-96 rounded-full bg-primary-200/35 dark:bg-primary-900/20 blur-3xl"></div>
      <div class="pointer-events-none absolute top-1/2 -start-24 w-80 h-80 rounded-full bg-teal-200/30 dark:bg-teal-900/15 blur-3xl"></div>

      <div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14 sm:pt-14 sm:pb-20 lg:pt-16 lg:pb-24">
        <div class="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">

          <!-- Start Column: Copy + Interactive Search -->
          <div class="lg:col-span-7 space-y-6">
            <!-- Trust Pill -->
            <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary-100/80 dark:bg-primary-950/80 border border-primary-200/70 dark:border-primary-800/60 text-primary-700 dark:text-primary-300 text-xs sm:text-sm font-semibold">
              <mat-icon class="!text-base !w-4 !h-4 text-primary-600 dark:text-primary-400">verified_user</mat-icon>
              <span>{{ 'HOME.HERO_BADGE' | translate }}</span>
            </div>

            <!-- Headline -->
            <div class="space-y-4">
              <h1 class="text-3xl sm:text-5xl lg:text-[54px] font-extrabold text-surface-900 dark:text-white leading-[1.15] tracking-tight">
                {{ 'HOME.HERO_TITLE' | translate }}
              </h1>
              <p class="text-base sm:text-lg text-surface-600 dark:text-surface-300 max-w-2xl leading-relaxed">
                {{ 'HOME.HERO_SUBTITLE' | translate }}
              </p>
            </div>

            <!-- Interactive Quick-Search Bar -->
            <form (ngSubmit)="onSearch()" class="bg-white dark:bg-surface-800/95 p-2 sm:p-2.5 rounded-2xl shadow-soft-xl border border-surface-200/80 dark:border-surface-700/80 flex flex-col sm:flex-row gap-2 sm:items-center">
              <!-- Doctor Name Input -->
              <div class="relative flex-1">
                <mat-icon class="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-surface-400 dark:text-surface-500 !text-xl !w-5 !h-5">search</mat-icon>
                <input
                  [(ngModel)]="searchQuery"
                  name="searchQuery"
                  type="search"
                  [placeholder]="'HOME.SEARCH_PLACEHOLDER' | translate"
                  class="w-full ps-11 pe-3 py-3 rounded-xl bg-surface-50/70 dark:bg-surface-900/70 border border-transparent focus:border-primary-400 focus:bg-white dark:focus:bg-surface-900 text-sm text-surface-900 dark:text-white placeholder:text-surface-400 focus:outline-none transition-colors"
                />
              </div>

              <!-- Divider on desktop -->
              <div class="hidden sm:block w-px h-8 bg-surface-200 dark:bg-surface-700"></div>

              <!-- Specialty Select -->
              <div class="relative sm:w-52">
                <mat-icon class="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-surface-400 dark:text-surface-500 !text-xl !w-5 !h-5">medical_services</mat-icon>
                <select
                  [(ngModel)]="selectedSpecialtyId"
                  name="selectedSpecialtyId"
                  class="w-full ps-10 pe-8 py-3 rounded-xl bg-surface-50/70 dark:bg-surface-900/70 border border-transparent focus:border-primary-400 focus:bg-white dark:focus:bg-surface-900 text-sm text-surface-800 dark:text-surface-100 focus:outline-none transition-colors appearance-none cursor-pointer"
                >
                  <option [ngValue]="null">{{ 'DOCTORS.ALL_SPECIALTIES' | translate }}</option>
                  <option *ngFor="let s of specialties()" [ngValue]="s.id">{{ s.name }}</option>
                </select>
                <mat-icon class="pointer-events-none absolute end-2.5 top-1/2 -translate-y-1/2 text-surface-400 !text-lg !w-[18px] !h-[18px]">expand_more</mat-icon>
              </div>

              <!-- Submit Button -->
              <button type="submit" class="btn-primary !py-3 !px-6 !rounded-xl shrink-0 shadow-md shadow-primary-600/20">
                <span>{{ 'HOME.SEARCH_BTN' | translate }}</span>
                <mat-icon class="!text-lg !w-[18px] !h-[18px] rtl:rotate-180">arrow_forward</mat-icon>
              </button>
            </form>

            <!-- Quick Popular Specialties -->
            <div *ngIf="specialties().length > 0" class="flex flex-wrap items-center gap-2 pt-1">
              <span class="text-xs font-semibold text-surface-500 dark:text-surface-400">{{ 'HOME.POPULAR_SEARCHES' | translate }}</span>
              <a *ngFor="let s of specialties().slice(0, 4)"
                 routerLink="/doctors"
                 [queryParams]="{ specialtyId: s.id }"
                 class="px-3 py-1 rounded-full text-xs font-medium bg-surface-100 dark:bg-surface-800 text-surface-700 dark:text-surface-300 hover:bg-primary-50 hover:text-primary-700 dark:hover:bg-primary-950/60 dark:hover:text-primary-300 border border-surface-200/60 dark:border-surface-700 transition-colors">
                {{ s.name }}
              </a>
            </div>

            <!-- Trust Micro-Points -->
            <div class="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs sm:text-sm text-surface-500 dark:text-surface-400">
              <div class="flex items-center gap-1.5">
                <mat-icon class="!text-base !w-4 !h-4 text-emerald-500">check_circle</mat-icon>
                <span>{{ 'HOME.INSTANT_CONFIRMATION' | translate }}</span>
              </div>
              <div class="flex items-center gap-1.5">
                <mat-icon class="!text-base !w-4 !h-4 text-primary-500">verified</mat-icon>
                <span>{{ 'HOME.DIGITAL_RECORDS' | translate }}</span>
              </div>
            </div>
          </div>

          <!-- End Column: Clean Live Platform Preview Card -->
          <div class="lg:col-span-5">
            <div class="relative mx-auto max-w-md lg:max-w-none">
              <!-- Main Visual Card -->
              <div class="relative rounded-3xl bg-white dark:bg-surface-800/90 border border-surface-200/80 dark:border-surface-700/80 shadow-soft-xl p-5 sm:p-6 space-y-5">
                <!-- Header row inside preview -->
                <div class="flex items-center justify-between gap-3 pb-4 border-b border-surface-100 dark:border-surface-700/70">
                  <div class="flex items-center gap-2.5">
                    <div class="w-10 h-10 rounded-xl bg-primary-600 text-white flex items-center justify-center shadow-sm">
                      <mat-icon class="!text-xl">event_available</mat-icon>
                    </div>
                    <div>
                      <div class="text-sm font-bold text-surface-900 dark:text-white">{{ 'HOME.BOOK_APPOINTMENT' | translate }}</div>
                      <div class="text-xs text-surface-500 dark:text-surface-400">{{ 'HOME.AVAILABLE_TODAY' | translate }}</div>
                    </div>
                  </div>
                  <span class="badge badge-success">
                    <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 me-1.5 animate-pulse"></span>
                    98%
                  </span>
                </div>

                <!-- Featured Doctor Spotlight (live from API or clean skeleton/fallback) -->
                <ng-container *ngIf="topDoctors().length > 0; else heroCardPlaceholder">
                  <a [routerLink]="['/doctors', topDoctors()[0].id]"
                     class="block rounded-2xl bg-surface-50 dark:bg-surface-900/70 border border-surface-100 dark:border-surface-700/60 p-4 hover:border-primary-300 dark:hover:border-primary-700 transition-colors group">
                    <div class="flex items-center gap-3.5">
                      <div class="relative shrink-0">
                        <div class="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 text-white flex items-center justify-center font-bold text-lg shadow-md">
                          {{ initials(topDoctors()[0].fullName) }}
                        </div>
                        <span class="absolute -bottom-1 -end-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-white dark:border-surface-900"></span>
                      </div>
                      <div class="flex-1 min-w-0">
                        <div class="font-bold text-surface-900 dark:text-white truncate group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                          {{ topDoctors()[0].fullName }}
                        </div>
                        <div class="text-xs text-surface-500 dark:text-surface-400 truncate mt-0.5">
                          {{ topDoctors()[0].specialtyName }}
                        </div>
                        <div class="flex items-center gap-2 mt-2">
                          <span class="inline-flex items-center gap-1 text-xs font-semibold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/30 px-2 py-0.5 rounded-full">
                            <mat-icon class="!text-[13px] !w-[13px] !h-[13px]">star</mat-icon>
                            {{ topDoctors()[0].rating || '5.0' }}
                          </span>
                          <span *ngIf="topDoctors()[0].defaultConsultationFee" class="text-xs font-bold text-surface-700 dark:text-surface-200">
                            {{ topDoctors()[0].defaultConsultationFee }} {{ 'COMMON.CURRENCY' | translate }}
                          </span>
                        </div>
                      </div>
                      <mat-icon class="text-surface-400 group-hover:text-primary-600 rtl:rotate-180 transition-colors">chevron_right</mat-icon>
                    </div>
                  </a>
                </ng-container>

                <ng-template #heroCardPlaceholder>
                  <div class="rounded-2xl bg-surface-50 dark:bg-surface-900/70 border border-surface-100 dark:border-surface-700/60 p-4 flex items-center gap-3.5">
                    <div class="w-14 h-14 rounded-2xl bg-primary-100 dark:bg-primary-900/40 text-primary-600 dark:text-primary-400 flex items-center justify-center shrink-0">
                      <mat-icon class="!text-2xl">medical_services</mat-icon>
                    </div>
                    <div class="flex-1">
                      <div class="font-bold text-surface-900 dark:text-white text-sm">{{ 'HOME.TOP_DOCTORS' | translate }}</div>
                      <div class="text-xs text-surface-500 dark:text-surface-400 mt-0.5">{{ 'HOME.DOCTORS_SUBTITLE' | translate }}</div>
                    </div>
                  </div>
                </ng-template>

                <!-- Mini Metrics Row -->
                <div class="grid grid-cols-2 gap-3">
                  <div class="rounded-2xl bg-primary-50/70 dark:bg-primary-950/40 border border-primary-100 dark:border-primary-900/50 p-3.5">
                    <div class="flex items-center gap-2 text-primary-600 dark:text-primary-400 mb-1">
                      <mat-icon class="!text-lg !w-[18px] !h-[18px]">medical_services</mat-icon>
                      <span class="text-xs font-semibold">{{ 'NAV.DOCTORS' | translate }}</span>
                    </div>
                    <div class="text-xl font-extrabold text-surface-900 dark:text-white">{{ stats().doctors || '50' }}+</div>
                    <div class="text-[11px] text-surface-500 dark:text-surface-400">{{ 'HOME.STATS_DOCTORS' | translate }}</div>
                  </div>
                  <div class="rounded-2xl bg-teal-50/70 dark:bg-teal-950/40 border border-teal-100 dark:border-teal-900/50 p-3.5">
                    <div class="flex items-center gap-2 text-teal-600 dark:text-teal-400 mb-1">
                      <mat-icon class="!text-lg !w-[18px] !h-[18px]">local_hospital</mat-icon>
                      <span class="text-xs font-semibold">{{ 'NAV.CLINICS' | translate }}</span>
                    </div>
                    <div class="text-xl font-extrabold text-surface-900 dark:text-white">{{ stats().clinics || '15' }}+</div>
                    <div class="text-[11px] text-surface-500 dark:text-surface-400">{{ 'HOME.STATS_CLINICS' | translate }}</div>
                  </div>
                </div>

                <!-- Quick Action Link -->
                <div class="flex items-center justify-between gap-3 pt-1">
                  <a routerLink="/doctors" class="btn-primary w-full !py-2.5 !text-sm">
                    <mat-icon class="!text-lg !w-[18px] !h-[18px]">calendar_month</mat-icon>
                    <span>{{ 'HOME.BOOK_APPOINTMENT' | translate }}</span>
                  </a>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>

    <!-- ═══════════════════════════════════════════════════════════════════ -->
    <!-- STATS STRIP                                                         -->
    <!-- ═══════════════════════════════════════════════════════════════════ -->
    <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 sm:-mt-8 relative z-10">
      <div class="bg-white dark:bg-surface-800 rounded-2xl shadow-soft-lg border border-surface-100 dark:border-surface-700/80 p-5 sm:p-6 grid grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6">
        <div class="flex items-center gap-3.5">
          <div class="stat-icon bg-primary-50 text-primary-600 dark:bg-primary-900/40 dark:text-primary-400">
            <mat-icon>medical_services</mat-icon>
          </div>
          <div class="min-w-0">
            <div class="text-xl sm:text-2xl font-extrabold text-surface-900 dark:text-white leading-tight">{{ stats().doctors || '50' }}+</div>
            <div class="text-xs sm:text-sm text-surface-500 dark:text-surface-400 truncate">{{ 'HOME.STATS_DOCTORS' | translate }}</div>
          </div>
        </div>
        <div class="flex items-center gap-3.5">
          <div class="stat-icon bg-teal-50 text-teal-600 dark:bg-teal-900/40 dark:text-teal-400">
            <mat-icon>local_hospital</mat-icon>
          </div>
          <div class="min-w-0">
            <div class="text-xl sm:text-2xl font-extrabold text-surface-900 dark:text-white leading-tight">{{ stats().clinics || '15' }}+</div>
            <div class="text-xs sm:text-sm text-surface-500 dark:text-surface-400 truncate">{{ 'HOME.STATS_CLINICS' | translate }}</div>
          </div>
        </div>
        <div class="flex items-center gap-3.5">
          <div class="stat-icon bg-amber-50 text-amber-600 dark:bg-amber-900/40 dark:text-amber-400">
            <mat-icon>star</mat-icon>
          </div>
          <div class="min-w-0">
            <div class="text-xl sm:text-2xl font-extrabold text-surface-900 dark:text-white leading-tight">98%</div>
            <div class="text-xs sm:text-sm text-surface-500 dark:text-surface-400 truncate">{{ 'HOME.SOCIAL_SATISFACTION' | translate }}</div>
          </div>
        </div>
        <div class="flex items-center gap-3.5">
          <div class="stat-icon bg-indigo-50 text-indigo-600 dark:bg-indigo-900/40 dark:text-indigo-400">
            <mat-icon>workspace_premium</mat-icon>
          </div>
          <div class="min-w-0">
            <div class="text-xl sm:text-2xl font-extrabold text-surface-900 dark:text-white leading-tight">{{ maxExperience() }}+</div>
            <div class="text-xs sm:text-sm text-surface-500 dark:text-surface-400 truncate">{{ 'HOME.SOCIAL_EXPERIENCE' | translate }}</div>
          </div>
        </div>
      </div>
    </section>

    <!-- ═══════════════════════════════════════════════════════════════════ -->
    <!-- FEATURED SPECIALTIES                                                -->
    <!-- ═══════════════════════════════════════════════════════════════════ -->
    <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
      <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <h2 class="text-2xl sm:text-3xl font-bold text-surface-900 dark:text-white tracking-tight">
            {{ 'HOME.FEATURED_SPECIALTIES' | translate }}
          </h2>
          <p class="text-sm sm:text-base text-surface-500 dark:text-surface-400 mt-1">
            {{ 'HOME.SPECIALTIES_SUBTITLE' | translate }}
          </p>
        </div>
        <a routerLink="/doctors" class="inline-flex items-center gap-1.5 text-sm font-semibold text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 transition-colors self-start sm:self-auto">
          <span>{{ 'HOME.VIEW_ALL' | translate }}</span>
          <mat-icon class="!text-lg !w-[18px] !h-[18px] rtl:rotate-180">arrow_forward</mat-icon>
        </a>
      </div>

      <!-- Loading Skeletons -->
      <div *ngIf="loadingSpecialties()" class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
        <div *ngFor="let i of [1,2,3,4,5,6]" class="card p-5 flex flex-col items-center gap-3">
          <div class="skeleton w-12 h-12 rounded-2xl"></div>
          <div class="skeleton h-4 w-20"></div>
          <div class="skeleton h-3 w-12"></div>
        </div>
      </div>

      <!-- Specialties Grid -->
      <div *ngIf="!loadingSpecialties()" class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5 sm:gap-4">
        <a *ngFor="let s of specialties(); let i = index"
           routerLink="/doctors"
           [queryParams]="{ specialtyId: s.id }"
           class="card card-interactive p-4 sm:p-5 text-center group flex flex-col items-center">
          <div class="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center mb-3 transition-transform duration-200 group-hover:scale-110"
               [ngClass]="getSpecialtyColor(i)">
            <mat-icon class="!text-2xl">{{ getSpecialtyIcon(s.name) }}</mat-icon>
          </div>
          <div class="font-bold text-sm text-surface-900 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors line-clamp-1">
            {{ s.name }}
          </div>
          <div class="text-xs text-surface-500 dark:text-surface-400 mt-1">
            {{ s.doctorsCount }} {{ 'NAV.DOCTORS' | translate }}
          </div>
        </a>
      </div>
    </section>

    <!-- ═══════════════════════════════════════════════════════════════════ -->
    <!-- TOP RATED DOCTORS                                                   -->
    <!-- ═══════════════════════════════════════════════════════════════════ -->
    <section class="bg-surface-50/70 dark:bg-surface-900/40 border-y border-surface-100 dark:border-surface-800/80 py-16 sm:py-20">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 class="text-2xl sm:text-3xl font-bold text-surface-900 dark:text-white tracking-tight">
              {{ 'HOME.TOP_DOCTORS' | translate }}
            </h2>
            <p class="text-sm sm:text-base text-surface-500 dark:text-surface-400 mt-1">
              {{ 'HOME.DOCTORS_SUBTITLE' | translate }}
            </p>
          </div>
          <a routerLink="/doctors" class="inline-flex items-center gap-1.5 text-sm font-semibold text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 transition-colors self-start sm:self-auto">
            <span>{{ 'HOME.VIEW_ALL_DOCTORS' | translate }}</span>
            <mat-icon class="!text-lg !w-[18px] !h-[18px] rtl:rotate-180">arrow_forward</mat-icon>
          </a>
        </div>

        <!-- Loading Skeletons -->
        <div *ngIf="loadingDoctors()" class="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div *ngFor="let i of [1,2,3,4]" class="card p-5 space-y-4">
            <div class="flex items-center gap-3.5">
              <div class="skeleton w-14 h-14 rounded-2xl"></div>
              <div class="flex-1 space-y-2">
                <div class="skeleton h-4 w-3/4"></div>
                <div class="skeleton h-3 w-1/2"></div>
              </div>
            </div>
            <div class="skeleton h-9 w-full rounded-xl"></div>
          </div>
        </div>

        <!-- Doctors Grid -->
        <div *ngIf="!loadingDoctors()" class="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <a *ngFor="let d of topDoctors()" [routerLink]="['/doctors', d.id]"
             class="card card-interactive p-5 flex flex-col justify-between group">
            <div>
              <!-- Header: Avatar + Name -->
              <div class="flex items-start gap-3.5">
                <div class="relative shrink-0">
                  <div class="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 text-white flex items-center justify-center font-bold text-lg shadow-md shadow-primary-600/20">
                    {{ initials(d.fullName) }}
                  </div>
                  <span *ngIf="d.isAvailableForBooking"
                        [title]="'HOME.AVAILABLE_TODAY' | translate"
                        class="absolute -bottom-1 -end-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-white dark:border-surface-800"></span>
                </div>
                <div class="flex-1 min-w-0">
                  <h3 class="font-bold text-surface-900 dark:text-white truncate group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                    {{ d.fullName }}
                  </h3>
                  <p class="text-xs sm:text-sm text-surface-500 dark:text-surface-400 truncate mt-0.5">
                    {{ d.specialtyName }}
                  </p>
                </div>
              </div>

              <!-- Rating & Experience -->
              <div class="flex items-center justify-between gap-2 mt-4 pt-3.5 border-t border-surface-100 dark:border-surface-700/60">
                <div class="inline-flex items-center gap-1 text-xs font-semibold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/30 px-2.5 py-1 rounded-full">
                  <mat-icon class="!text-[14px] !w-[14px] !h-[14px]">star</mat-icon>
                  <span>{{ d.rating || '5.0' }}</span>
                </div>
                <span class="text-xs text-surface-500 dark:text-surface-400">
                  {{ d.yearsOfExperience }} {{ 'DOCTORS.YEARS_EXPERIENCE' | translate }}
                </span>
              </div>
            </div>

            <!-- Fee & Book Action -->
            <div class="mt-4 pt-3.5 border-t border-surface-100 dark:border-surface-700/60 flex items-center justify-between gap-2">
              <div *ngIf="d.defaultConsultationFee; else noFee" class="text-sm font-bold text-surface-900 dark:text-white">
                {{ d.defaultConsultationFee }}
                <span class="text-xs font-normal text-surface-500 dark:text-surface-400">{{ 'COMMON.CURRENCY' | translate }}</span>
              </div>
              <ng-template #noFee>
                <span class="badge badge-success">{{ 'HOME.AVAILABLE_TODAY' | translate }}</span>
              </ng-template>

              <span class="inline-flex items-center gap-1 text-xs font-semibold text-primary-600 dark:text-primary-400 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 transition-transform">
                <span>{{ 'HOME.BOOK_NOW' | translate }}</span>
                <mat-icon class="!text-base !w-4 !h-4 rtl:rotate-180">arrow_forward</mat-icon>
              </span>
            </div>
          </a>
        </div>
      </div>
    </section>

    <!-- ═══════════════════════════════════════════════════════════════════ -->
    <!-- FEATURED CLINICS                                                    -->
    <!-- ═══════════════════════════════════════════════════════════════════ -->
    <section *ngIf="featuredClinics().length > 0" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
      <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <h2 class="text-2xl sm:text-3xl font-bold text-surface-900 dark:text-white tracking-tight">
            {{ 'HOME.FEATURED_CLINICS' | translate }}
          </h2>
          <p class="text-sm sm:text-base text-surface-500 dark:text-surface-400 mt-1">
            {{ 'HOME.CLINICS_SUBTITLE' | translate }}
          </p>
        </div>
        <a routerLink="/clinics" class="inline-flex items-center gap-1.5 text-sm font-semibold text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 transition-colors self-start sm:self-auto">
          <span>{{ 'HOME.VIEW_ALL_CLINICS' | translate }}</span>
          <mat-icon class="!text-lg !w-[18px] !h-[18px] rtl:rotate-180">arrow_forward</mat-icon>
        </a>
      </div>

      <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <a *ngFor="let c of featuredClinics()" routerLink="/clinics" class="card card-interactive p-5 flex flex-col justify-between group">
          <div>
            <div class="flex items-center justify-between gap-3 mb-4">
              <div class="w-12 h-12 rounded-2xl bg-teal-50 dark:bg-teal-900/30 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0">
                <mat-icon class="!text-2xl">local_hospital</mat-icon>
              </div>
              <span class="badge badge-info">{{ c.doctorsCount }} {{ 'NAV.DOCTORS' | translate }}</span>
            </div>
            <h3 class="font-bold text-surface-900 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors line-clamp-1">
              {{ c.name }}
            </h3>
            <p *ngIf="c.city || c.address" class="flex items-start gap-1.5 text-xs text-surface-500 dark:text-surface-400 mt-2 line-clamp-2">
              <mat-icon class="!text-sm !w-3.5 !h-3.5 mt-0.5 shrink-0 text-surface-400">location_on</mat-icon>
              <span>{{ c.city || c.address }}</span>
            </p>
          </div>
          <div *ngIf="c.phoneNumber" class="mt-4 pt-3 border-t border-surface-100 dark:border-surface-700/60 flex items-center gap-1.5 text-xs text-surface-500 dark:text-surface-400">
            <mat-icon class="!text-sm !w-3.5 !h-3.5 text-surface-400">phone</mat-icon>
            <span dir="ltr">{{ c.phoneNumber }}</span>
          </div>
        </a>
      </div>
    </section>

    <!-- ═══════════════════════════════════════════════════════════════════ -->
    <!-- HOW IT WORKS                                                        -->
    <!-- ═══════════════════════════════════════════════════════════════════ -->
    <section class="bg-surface-50/70 dark:bg-surface-900/40 border-y border-surface-100 dark:border-surface-800/80 py-16 sm:py-20">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center max-w-2xl mx-auto mb-12 sm:mb-14 space-y-2.5">
          <h2 class="text-2xl sm:text-3xl font-bold text-surface-900 dark:text-white tracking-tight">
            {{ 'HOME.HOW_IT_WORKS' | translate }}
          </h2>
          <p class="text-sm sm:text-base text-surface-500 dark:text-surface-400">
            {{ 'HOME.HOW_IT_WORKS_SUBTITLE' | translate }}
          </p>
        </div>

        <div class="grid md:grid-cols-3 gap-6 sm:gap-8 relative">
          <!-- Connector line on desktop -->
          <div class="hidden md:block absolute top-12 start-[18%] end-[18%] h-0.5 bg-gradient-to-r from-primary-200 via-teal-200 to-amber-200 dark:from-primary-800 dark:via-teal-800 dark:to-amber-800"></div>

          <div class="card p-6 sm:p-7 text-center relative">
            <div class="w-14 h-14 rounded-2xl bg-primary-600 text-white mx-auto flex items-center justify-center mb-5 shadow-md shadow-primary-600/25 relative z-10">
              <mat-icon class="!text-2xl">search</mat-icon>
              <span class="absolute -top-2 -end-2 w-6 h-6 rounded-full bg-white dark:bg-surface-800 text-primary-600 dark:text-primary-400 border border-primary-200 dark:border-primary-700 text-xs font-bold flex items-center justify-center">1</span>
            </div>
            <h3 class="text-lg font-bold text-surface-900 dark:text-white mb-2">{{ 'HOME.STEP_1_TITLE' | translate }}</h3>
            <p class="text-sm text-surface-500 dark:text-surface-400 leading-relaxed">{{ 'HOME.STEP_1_DESC' | translate }}</p>
          </div>

          <div class="card p-6 sm:p-7 text-center relative">
            <div class="w-14 h-14 rounded-2xl bg-teal-600 text-white mx-auto flex items-center justify-center mb-5 shadow-md shadow-teal-600/25 relative z-10">
              <mat-icon class="!text-2xl">event_available</mat-icon>
              <span class="absolute -top-2 -end-2 w-6 h-6 rounded-full bg-white dark:bg-surface-800 text-teal-600 dark:text-teal-400 border border-teal-200 dark:border-teal-700 text-xs font-bold flex items-center justify-center">2</span>
            </div>
            <h3 class="text-lg font-bold text-surface-900 dark:text-white mb-2">{{ 'HOME.STEP_2_TITLE' | translate }}</h3>
            <p class="text-sm text-surface-500 dark:text-surface-400 leading-relaxed">{{ 'HOME.STEP_2_DESC' | translate }}</p>
          </div>

          <div class="card p-6 sm:p-7 text-center relative">
            <div class="w-14 h-14 rounded-2xl bg-amber-500 text-white mx-auto flex items-center justify-center mb-5 shadow-md shadow-amber-500/25 relative z-10">
              <mat-icon class="!text-2xl">medical_services</mat-icon>
              <span class="absolute -top-2 -end-2 w-6 h-6 rounded-full bg-white dark:bg-surface-800 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-700 text-xs font-bold flex items-center justify-center">3</span>
            </div>
            <h3 class="text-lg font-bold text-surface-900 dark:text-white mb-2">{{ 'HOME.STEP_3_TITLE' | translate }}</h3>
            <p class="text-sm text-surface-500 dark:text-surface-400 leading-relaxed">{{ 'HOME.STEP_3_DESC' | translate }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- ═══════════════════════════════════════════════════════════════════ -->
    <!-- WHY SHEFAA                                                          -->
    <!-- ═══════════════════════════════════════════════════════════════════ -->
    <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
      <div class="text-center max-w-2xl mx-auto mb-12 space-y-2.5">
        <h2 class="text-2xl sm:text-3xl font-bold text-surface-900 dark:text-white tracking-tight">
          {{ 'HOME.WHY_SHEFAA' | translate }}
        </h2>
        <p class="text-sm sm:text-base text-surface-500 dark:text-surface-400">
          {{ 'HOME.WHY_SHEFAA_SUBTITLE' | translate }}
        </p>
      </div>

      <div class="grid md:grid-cols-3 gap-6">
        <div class="card p-6 space-y-3">
          <div class="w-11 h-11 rounded-xl bg-primary-50 dark:bg-primary-900/40 text-primary-600 dark:text-primary-400 flex items-center justify-center">
            <mat-icon>bolt</mat-icon>
          </div>
          <h3 class="text-base sm:text-lg font-bold text-surface-900 dark:text-white">{{ 'HOME.FEATURE_1_TITLE' | translate }}</h3>
          <p class="text-sm text-surface-500 dark:text-surface-400 leading-relaxed">{{ 'HOME.FEATURE_1_DESC' | translate }}</p>
        </div>
        <div class="card p-6 space-y-3">
          <div class="w-11 h-11 rounded-xl bg-teal-50 dark:bg-teal-900/40 text-teal-600 dark:text-teal-400 flex items-center justify-center">
            <mat-icon>folder_shared</mat-icon>
          </div>
          <h3 class="text-base sm:text-lg font-bold text-surface-900 dark:text-white">{{ 'HOME.FEATURE_2_TITLE' | translate }}</h3>
          <p class="text-sm text-surface-500 dark:text-surface-400 leading-relaxed">{{ 'HOME.FEATURE_2_DESC' | translate }}</p>
        </div>
        <div class="card p-6 space-y-3">
          <div class="w-11 h-11 rounded-xl bg-emerald-50 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <mat-icon>verified_user</mat-icon>
          </div>
          <h3 class="text-base sm:text-lg font-bold text-surface-900 dark:text-white">{{ 'HOME.FEATURE_3_TITLE' | translate }}</h3>
          <p class="text-sm text-surface-500 dark:text-surface-400 leading-relaxed">{{ 'HOME.FEATURE_3_DESC' | translate }}</p>
        </div>
      </div>
    </section>

    <!-- ═══════════════════════════════════════════════════════════════════ -->
    <!-- CTA BANNER                                                          -->
    <!-- ═══════════════════════════════════════════════════════════════════ -->
    <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-24">
      <div class="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary-700 via-primary-600 to-sky-600 dark:from-primary-900 dark:via-primary-800 dark:to-sky-900 px-6 py-12 sm:p-14 text-center shadow-soft-xl">
        <div class="pointer-events-none absolute -top-20 -end-20 w-72 h-72 rounded-full bg-white/10 blur-3xl"></div>
        <div class="pointer-events-none absolute -bottom-20 -start-20 w-72 h-72 rounded-full bg-teal-300/15 blur-3xl"></div>

        <div class="relative z-10 max-w-2xl mx-auto space-y-5">
          <h2 class="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            {{ 'HOME.CTA_TITLE' | translate }}
          </h2>
          <p class="text-base sm:text-lg text-white/85">
            {{ 'HOME.CTA_SUBTITLE' | translate }}
          </p>
          <div class="flex flex-col sm:flex-row flex-wrap gap-3 justify-center pt-2">
            <a routerLink="/doctors" class="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-white text-primary-700 font-bold text-sm sm:text-base shadow-lg hover:bg-primary-50 hover:-translate-y-0.5 active:scale-[0.98] transition-all">
              <mat-icon class="!text-xl">search</mat-icon>
              <span>{{ 'HOME.FIND_DOCTOR' | translate }}</span>
            </a>
            <a routerLink="/clinics" class="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl border border-white/35 bg-white/10 text-white font-semibold text-sm sm:text-base hover:bg-white/20 active:scale-[0.98] transition-all">
              <mat-icon class="!text-xl">local_hospital</mat-icon>
              <span>{{ 'NAV.CLINICS' | translate }}</span>
            </a>
            <a routerLink="/auth/register" class="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-white/95 font-semibold text-sm sm:text-base hover:bg-white/10 transition-all">
              <span>{{ 'HOME.JOIN_AS_PROVIDER' | translate }}</span>
              <mat-icon class="!text-lg !w-[18px] !h-[18px] rtl:rotate-180">arrow_forward</mat-icon>
            </a>
          </div>
        </div>
      </div>
    </section>
  `
})
export class HomeComponent implements OnInit {
  private data = inject(DataService);
  private router = inject(Router);

  loadingSpecialties = signal(true);
  loadingDoctors = signal(true);

  specialties = signal<SpecialtyDto[]>([]);
  topDoctors = signal<DoctorDto[]>([]);
  featuredClinics = signal<ClinicDto[]>([]);
  maxExperience = signal(10);
  stats = signal({ doctors: 0, clinics: 0 });

  searchQuery = '';
  selectedSpecialtyId: number | null = null;

  private readonly specialtyColors = [
    'bg-primary-50 text-primary-600 dark:bg-primary-900/40 dark:text-primary-400',
    'bg-teal-50 text-teal-600 dark:bg-teal-900/40 dark:text-teal-400',
    'bg-indigo-50 text-indigo-600 dark:bg-indigo-900/40 dark:text-indigo-400',
    'bg-amber-50 text-amber-600 dark:bg-amber-900/40 dark:text-amber-400',
    'bg-rose-50 text-rose-600 dark:bg-rose-900/40 dark:text-rose-400',
    'bg-sky-50 text-sky-600 dark:bg-sky-900/40 dark:text-sky-400',
    'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-400',
    'bg-violet-50 text-violet-600 dark:bg-violet-900/40 dark:text-violet-400',
  ];

  ngOnInit() {
    this.data.listSpecialties(1, 12).subscribe({
      next: r => {
        this.specialties.set(r.items ?? []);
        this.loadingSpecialties.set(false);
      },
      error: () => this.loadingSpecialties.set(false)
    });

    this.data.listDoctors(1, 8, undefined, undefined, true).subscribe({
      next: r => {
        const items = r.items ?? [];
        this.topDoctors.set(items);
        const yrs = items.map(d => d.yearsOfExperience ?? 0);
        this.maxExperience.set(Math.max(...yrs, 10));
        this.stats.update(s => ({ ...s, doctors: r.totalCount || items.length }));
        this.loadingDoctors.set(false);
      },
      error: () => this.loadingDoctors.set(false)
    });

    this.data.listClinics(1, 4).subscribe({
      next: r => {
        const items = r.items ?? [];
        this.featuredClinics.set(items);
        this.stats.update(s => ({ ...s, clinics: r.totalCount || items.length }));
      },
      error: () => {}
    });
  }

  onSearch() {
    const queryParams: Record<string, string | number> = {};
    if (this.searchQuery.trim()) queryParams['search'] = this.searchQuery.trim();
    if (this.selectedSpecialtyId) queryParams['specialtyId'] = this.selectedSpecialtyId;
    this.router.navigate(['/doctors'], { queryParams });
  }

  initials(name: string) {
    return (name || '')
      .split(' ')
      .filter(Boolean)
      .map(x => x[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  }

  getSpecialtyColor(index: number) {
    return this.specialtyColors[index % this.specialtyColors.length];
  }

  getSpecialtyIcon(name: string): string {
    const n = (name || '').toLowerCase();
    if (n.includes('cardio') || n.includes('قلب')) return 'favorite';
    if (n.includes('pediatr') || n.includes('أطفال') || n.includes('اطفال')) return 'child_care';
    if (n.includes('ophthalm') || n.includes('eye') || n.includes('عيون')) return 'visibility';
    if (n.includes('neuro') || n.includes('مخ') || n.includes('أعصاب')) return 'psychology';
    if (n.includes('ortho') || n.includes('عظام')) return 'accessibility_new';
    if (n.includes('derma') || n.includes('جلدية')) return 'spa';
    if (n.includes('dent') || n.includes('أسنان') || n.includes('اسنان')) return 'mood';
    if (n.includes('gyne') || n.includes('نساء')) return 'pregnant_woman';
    if (n.includes('ent') || n.includes('أنف') || n.includes('أذن')) return 'hearing';
    return 'medical_services';
  }
}
