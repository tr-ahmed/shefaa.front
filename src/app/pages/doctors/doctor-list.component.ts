import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { TranslateModule } from '@ngx-translate/core';
import { DataService } from '../../core/services/data.service';
import { LanguageService } from '../../core/services/language.service';
import { LocationService } from '../../core/services/location.service';
import { AuthService } from '../../core/services/auth.service';
import { ClinicDto, DoctorDto, SpecialtyDto } from '../../core/models';

type SortMode = 'default' | 'nearest' | 'rating' | 'fee_asc' | 'fee_desc' | 'exp';
type FeeFilter = 'all' | 'under300' | '300to500' | 'over500';
type GenderFilter = 'all' | 'male' | 'female';
type AvailabilityFilter = 'any' | 'today' | 'tomorrow';
type FacilityFilter = 'all' | 'clinic' | 'hospital' | 'center' | 'lab';

@Component({
  selector: 'app-doctor-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, MatIconModule, MatButtonModule, TranslateModule],
  template: `
    <!-- ═══════════════════════════════════════════════════════════════════ -->
    <!-- TOP SEARCH BANNER (Vezeeta-Style Segmented Search in Shefaa Theme)  -->
    <!-- ═══════════════════════════════════════════════════════════════════ -->
    <section class="relative overflow-hidden bg-gradient-to-r from-[#0A4D68] via-[#0B667A] to-[#0D8A82] text-white border-b border-white/10">
      <div class="absolute inset-0 bg-cover bg-center opacity-15"
           style="background-image: url('assets/images/service-partners.jpg');"></div>

      <div class="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-9">
        <div class="mb-5">
          <h1 class="text-xl sm:text-3xl font-extrabold tracking-tight">{{ 'DOCTORS.BANNER_TITLE' | translate }}</h1>
          <p class="text-xs sm:text-sm text-teal-50/90 mt-1">{{ 'DOCTORS.BANNER_SUBTITLE' | translate }}</p>
        </div>

        <!-- Floating White Segmented Search Bar -->
        <form (ngSubmit)="reload()" class="bg-white dark:bg-surface-900 rounded-2xl shadow-xl p-2 sm:p-2.5 border border-white/60 dark:border-surface-700">
          <div class="grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-0 md:divide-x md:rtl:divide-x-reverse divide-surface-200 dark:divide-surface-700 items-stretch">

            <!-- Specialty Select -->
            <div class="md:col-span-3 px-3 py-1.5 flex flex-col justify-center rounded-xl md:rounded-none bg-surface-50/80 md:bg-transparent dark:bg-surface-800/60 md:dark:bg-transparent">
              <label class="text-[11px] font-semibold text-surface-400 ps-7 mb-0.5">{{ 'HOME.FIELD_SPECIALTY_LABEL' | translate }}</label>
              <div class="relative flex items-center">
                <mat-icon class="text-[#0D9488] !text-xl !w-5 !h-5 shrink-0 me-2">medical_services</mat-icon>
                <select [(ngModel)]="specialtyId" name="specialtyId" (change)="reload()"
                        class="w-full bg-transparent text-sm font-bold text-[#0A4D68] dark:text-white focus:outline-none appearance-none cursor-pointer pe-6">
                  <option [ngValue]="null" class="text-surface-900">{{ 'DOCTORS.ALL_SPECIALTIES' | translate }}</option>
                  <option *ngFor="let s of specialties()" [ngValue]="s.id" class="text-surface-900">{{ localizedName(s) }}</option>
                </select>
                <mat-icon class="pointer-events-none absolute end-0 text-surface-400 !text-lg">expand_more</mat-icon>
              </div>
            </div>

            <!-- Governorate Select -->
            <div class="md:col-span-2 px-3 py-1.5 flex flex-col justify-center rounded-xl md:rounded-none bg-surface-50/80 md:bg-transparent dark:bg-surface-800/60 md:dark:bg-transparent">
              <label class="text-[11px] font-semibold text-surface-400 ps-7 mb-0.5">{{ 'LOCATION.GOVERNORATE_LABEL' | translate }}</label>
              <div class="relative flex items-center">
                <mat-icon class="text-[#0D9488] !text-xl !w-5 !h-5 shrink-0 me-2">location_on</mat-icon>
                <select [ngModel]="governorateFilter()" (ngModelChange)="onGovernorateChange($event)" name="governorate"
                        class="w-full bg-transparent text-sm font-bold text-[#0A4D68] dark:text-white focus:outline-none appearance-none cursor-pointer pe-6">
                  <option [ngValue]="null" class="text-surface-900">{{ 'LOCATION.ALL_GOVERNORATES' | translate }}</option>
                  <option *ngFor="let g of loc.governorates" [ngValue]="g.key" class="text-surface-900">{{ govName(g) }}</option>
                </select>
                <mat-icon class="pointer-events-none absolute end-0 text-surface-400 !text-lg">expand_more</mat-icon>
              </div>
            </div>

            <!-- District / Area Select -->
            <div class="md:col-span-2 px-3 py-1.5 flex flex-col justify-center rounded-xl md:rounded-none bg-surface-50/80 md:bg-transparent dark:bg-surface-800/60 md:dark:bg-transparent">
              <label class="text-[11px] font-semibold text-surface-400 ps-7 mb-0.5">{{ 'LOCATION.AREA_LABEL' | translate }}</label>
              <div class="relative flex items-center">
                <mat-icon class="text-[#0D9488] !text-xl !w-5 !h-5 shrink-0 me-2">place</mat-icon>
                <select [ngModel]="areaFilter()" (ngModelChange)="areaFilter.set($event)" name="area"
                        [disabled]="!governorateFilter()"
                        class="w-full bg-transparent text-sm font-bold text-[#0A4D68] dark:text-white focus:outline-none appearance-none cursor-pointer pe-6 disabled:opacity-50 disabled:cursor-not-allowed">
                  <option [ngValue]="null" class="text-surface-900">{{ 'LOCATION.ALL_AREAS' | translate }}</option>
                  <option *ngFor="let a of availableAreas()" [ngValue]="a.key" class="text-surface-900">{{ govName(a) }}</option>
                </select>
                <mat-icon class="pointer-events-none absolute end-0 text-surface-400 !text-lg">expand_more</mat-icon>
              </div>
            </div>

            <!-- Doctor Name Input -->
            <div class="md:col-span-3 px-3 py-1.5 flex flex-col justify-center rounded-xl md:rounded-none bg-surface-50/80 md:bg-transparent dark:bg-surface-800/60 md:dark:bg-transparent">
              <label class="text-[11px] font-semibold text-surface-400 ps-7 mb-0.5">{{ 'HOME.FIELD_DOCTOR_LABEL' | translate }}</label>
              <div class="flex items-center">
                <mat-icon class="text-[#0D9488] !text-xl !w-5 !h-5 shrink-0 me-2">person_search</mat-icon>
                <input [(ngModel)]="search" name="search" (input)="reload()" type="search"
                       [placeholder]="'HOME.FIELD_DOCTOR_PH' | translate"
                       class="w-full bg-transparent text-sm font-semibold text-surface-900 dark:text-white placeholder:text-surface-400 placeholder:font-normal focus:outline-none" />
              </div>
            </div>

            <!-- Search Action -->
            <div class="md:col-span-2 md:ps-2.5 flex items-stretch">
              <button type="submit"
                      class="w-full py-3 px-5 rounded-xl bg-gradient-to-r from-[#0D9488] to-[#0B667A] hover:from-[#0B667A] hover:to-[#08545C] text-white font-bold text-sm sm:text-base shadow-md flex items-center justify-center gap-1.5 transition-all">
                <mat-icon class="!text-xl">search</mat-icon>
                <span>{{ 'HOME.SEARCH_ACTION' | translate }}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </section>

    <!-- ═══════════════════════════════════════════════════════════════════ -->
    <!-- MAIN RESULTS + SIDEBAR FILTER LAYOUT                                -->
    <!-- ═══════════════════════════════════════════════════════════════════ -->
    <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">

      <!-- Breadcrumb -->
      <div class="flex items-center gap-1.5 text-xs text-surface-500 dark:text-surface-400 mb-4">
        <a routerLink="/" class="hover:text-[#0D9488] font-medium">{{ 'APP_NAME' | translate }}</a>
        <span>/</span>
        <span class="font-semibold text-surface-700 dark:text-surface-200">{{ activeSpecialtyLabel() }}</span>
      </div>

      <!-- Mobile Filter Toggle + Sort Bar -->
      <div class="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div class="flex items-center gap-2.5">
          <h2 class="text-lg sm:text-xl font-extrabold text-surface-900 dark:text-white">
            {{ activeSpecialtyLabel() }}
          </h2>
          <span class="badge badge-info !text-xs">
            {{ filteredDoctors().length }} {{ 'DOCTORS.DOCTOR_COUNT_LABEL' | translate }}
          </span>
        </div>

        <div class="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
          <!-- Near Me GPS Button -->
          <button type="button" (click)="activateNearMe()"
                  [disabled]="loc.locating()"
                  class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border shadow-sm transition-all"
                  [ngClass]="loc.coords() && sortBy() === 'nearest'
                    ? 'bg-[#0D9488] border-[#0D9488] text-white'
                    : 'bg-white dark:bg-surface-900 border-surface-200 dark:border-surface-700 text-[#0A4D68] dark:text-emerald-300 hover:border-[#0D9488]'">
            <mat-icon class="!text-base !w-4 !h-4">my_location</mat-icon>
            <span>{{ (loc.locating() ? 'LOCATION.LOCATING' : (loc.coords() ? 'LOCATION.LOCATION_ACTIVE' : 'LOCATION.NEAR_ME')) | translate }}</span>
          </button>

          <!-- Mobile Filter Button -->
          <button type="button" (click)="mobileFiltersOpen.set(!mobileFiltersOpen())"
                  class="lg:hidden inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-700 text-xs font-bold text-[#0A4D68] dark:text-emerald-300 shadow-sm">
            <mat-icon class="!text-base !w-4 !h-4 text-[#0D9488]">filter_alt</mat-icon>
            <span>{{ 'DOCTORS.FILTER_TITLE' | translate }}</span>
          </button>

          <!-- Sort Dropdown -->
          <div class="flex items-center gap-2">
            <span class="text-xs font-semibold text-surface-500 dark:text-surface-400 hidden sm:inline">{{ 'DOCTORS.SORT_BY' | translate }}</span>
            <select [ngModel]="sortBy()" (ngModelChange)="onSortChange($event)"
                    class="px-3 py-2 rounded-xl bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-700 text-xs sm:text-sm font-semibold text-surface-800 dark:text-surface-100 focus:outline-none focus:border-[#0D9488] shadow-sm cursor-pointer">
              <option value="default">{{ 'DOCTORS.SORT_DEFAULT' | translate }}</option>
              <option value="nearest">{{ 'LOCATION.SORT_NEAREST' | translate }}</option>
              <option value="rating">{{ 'DOCTORS.SORT_RATING' | translate }}</option>
              <option value="fee_asc">{{ 'DOCTORS.SORT_FEE_LOW' | translate }}</option>
              <option value="fee_desc">{{ 'DOCTORS.SORT_FEE_HIGH' | translate }}</option>
              <option value="exp">{{ 'DOCTORS.SORT_EXPERIENCE' | translate }}</option>
            </select>
          </div>
        </div>
      </div>

      <!-- Location Error Alert (if permission denied) -->
      <div *ngIf="loc.locationError()" class="mb-4 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 px-4 py-2.5 text-xs flex items-center gap-2">
        <mat-icon class="!text-base !w-4 !h-4">location_off</mat-icon>
        <span>{{ loc.locationError()! | translate }}</span>
      </div>

      <div class="grid lg:grid-cols-12 gap-6 items-start">

        <!-- ═══════════ FILTER SIDEBAR ("حدد بحثك") ═══════════ -->
        <aside class="lg:col-span-3 lg:sticky lg:top-20"
               [ngClass]="mobileFiltersOpen() ? 'block' : 'hidden lg:block'">
          <div class="bg-white dark:bg-surface-900 rounded-2xl border border-surface-200/80 dark:border-surface-800 shadow-soft overflow-hidden">

            <!-- Branded Header -->
            <div class="bg-gradient-to-r from-[#0A4D68] to-[#0D9488] text-white px-4 py-3.5 flex items-center justify-between">
              <div class="flex items-center gap-2 font-bold text-sm">
                <mat-icon class="!text-lg !w-[18px] !h-[18px]">filter_alt</mat-icon>
                <span>{{ 'DOCTORS.FILTER_TITLE' | translate }}</span>
              </div>
              <button type="button" (click)="resetFilters()"
                      class="text-[11px] font-semibold text-emerald-100 hover:text-white underline">
                {{ 'DOCTORS.RESET_FILTERS' | translate }}
              </button>
            </div>

            <div class="divide-y divide-surface-100 dark:divide-surface-800">

              <!-- Filter 1: Gender (النوع) -->
              <div class="p-4">
                <button type="button" (click)="openGender.set(!openGender())"
                        class="w-full flex items-center justify-between text-sm font-bold text-[#0A4D68] dark:text-emerald-300">
                  <span class="flex items-center gap-2">
                    <mat-icon class="!text-lg !w-[18px] !h-[18px] text-[#0D9488]">wc</mat-icon>
                    {{ 'DOCTORS.FILTER_GENDER' | translate }}
                  </span>
                  <mat-icon class="!text-lg text-surface-400 transition-transform" [class.rotate-180]="openGender()">expand_more</mat-icon>
                </button>
                <div *ngIf="openGender()" class="mt-3 space-y-2 text-xs sm:text-sm text-surface-700 dark:text-surface-300">
                  <label class="flex items-center gap-2.5 cursor-pointer">
                    <input type="radio" name="genderFilter" [checked]="genderFilter() === 'all'" (change)="genderFilter.set('all')" class="accent-[#0D9488]" />
                    <span>{{ 'COMMON.ALL' | translate }}</span>
                  </label>
                  <label class="flex items-center gap-2.5 cursor-pointer">
                    <input type="radio" name="genderFilter" [checked]="genderFilter() === 'male'" (change)="genderFilter.set('male')" class="accent-[#0D9488]" />
                    <span>{{ 'DOCTORS.GENDER_MALE' | translate }}</span>
                  </label>
                  <label class="flex items-center gap-2.5 cursor-pointer">
                    <input type="radio" name="genderFilter" [checked]="genderFilter() === 'female'" (change)="genderFilter.set('female')" class="accent-[#0D9488]" />
                    <span>{{ 'DOCTORS.GENDER_FEMALE' | translate }}</span>
                  </label>
                </div>
              </div>

              <!-- Filter 2: Availability (اليوم / غداً / أي يوم) -->
              <div class="p-4">
                <button type="button" (click)="openAvailability.set(!openAvailability())"
                        class="w-full flex items-center justify-between text-sm font-bold text-[#0A4D68] dark:text-emerald-300">
                  <span class="flex items-center gap-2">
                    <mat-icon class="!text-lg !w-[18px] !h-[18px] text-[#0D9488]">event_available</mat-icon>
                    {{ 'DOCTORS.FILTER_AVAILABILITY' | translate }}
                  </span>
                  <mat-icon class="!text-lg text-surface-400 transition-transform" [class.rotate-180]="openAvailability()">expand_more</mat-icon>
                </button>
                <div *ngIf="openAvailability()" class="mt-3 space-y-2 text-xs sm:text-sm text-surface-700 dark:text-surface-300">
                  <label class="flex items-center gap-2.5 cursor-pointer">
                    <input type="radio" name="availFilter" [checked]="availabilityFilter() === 'any'" (change)="availabilityFilter.set('any')" class="accent-[#0D9488]" />
                    <span>{{ 'DOCTORS.AVAIL_ANY' | translate }}</span>
                  </label>
                  <label class="flex items-center gap-2.5 cursor-pointer">
                    <input type="radio" name="availFilter" [checked]="availabilityFilter() === 'today'" (change)="availabilityFilter.set('today')" class="accent-[#0D9488]" />
                    <span>{{ 'DOCTORS.AVAIL_TODAY' | translate }}</span>
                  </label>
                  <label class="flex items-center gap-2.5 cursor-pointer">
                    <input type="radio" name="availFilter" [checked]="availabilityFilter() === 'tomorrow'" (change)="availabilityFilter.set('tomorrow')" class="accent-[#0D9488]" />
                    <span>{{ 'DOCTORS.AVAIL_TOMORROW' | translate }}</span>
                  </label>
                </div>
              </div>

              <!-- Filter 3: Facility Type (نوع المنشأة) -->
              <div class="p-4">
                <button type="button" (click)="openFacility.set(!openFacility())"
                        class="w-full flex items-center justify-between text-sm font-bold text-[#0A4D68] dark:text-emerald-300">
                  <span class="flex items-center gap-2">
                    <mat-icon class="!text-lg !w-[18px] !h-[18px] text-[#0D9488]">local_hospital</mat-icon>
                    {{ 'DOCTORS.FILTER_FACILITY' | translate }}
                  </span>
                  <mat-icon class="!text-lg text-surface-400 transition-transform" [class.rotate-180]="openFacility()">expand_more</mat-icon>
                </button>
                <div *ngIf="openFacility()" class="mt-3 space-y-2 text-xs sm:text-sm text-surface-700 dark:text-surface-300">
                  <label class="flex items-center gap-2.5 cursor-pointer">
                    <input type="radio" name="facilityFilter" [checked]="facilityFilter() === 'all'" (change)="facilityFilter.set('all')" class="accent-[#0D9488]" />
                    <span>{{ 'COMMON.ALL' | translate }}</span>
                  </label>
                  <label class="flex items-center gap-2.5 cursor-pointer">
                    <input type="radio" name="facilityFilter" [checked]="facilityFilter() === 'clinic'" (change)="facilityFilter.set('clinic')" class="accent-[#0D9488]" />
                    <span>{{ 'DOCTORS.FACILITY_CLINIC' | translate }}</span>
                  </label>
                  <label class="flex items-center gap-2.5 cursor-pointer">
                    <input type="radio" name="facilityFilter" [checked]="facilityFilter() === 'hospital'" (change)="facilityFilter.set('hospital')" class="accent-[#0D9488]" />
                    <span>{{ 'DOCTORS.FACILITY_HOSPITAL' | translate }}</span>
                  </label>
                  <label class="flex items-center gap-2.5 cursor-pointer">
                    <input type="radio" name="facilityFilter" [checked]="facilityFilter() === 'center'" (change)="facilityFilter.set('center')" class="accent-[#0D9488]" />
                    <span>{{ 'DOCTORS.FACILITY_CENTER' | translate }}</span>
                  </label>
                  <label class="flex items-center gap-2.5 cursor-pointer">
                    <input type="radio" name="facilityFilter" [checked]="facilityFilter() === 'lab'" (change)="facilityFilter.set('lab')" class="accent-[#0D9488]" />
                    <span>{{ 'DOCTORS.FACILITY_LAB' | translate }}</span>
                  </label>
                </div>
              </div>

              <!-- Filter 4: Consultation Fee -->
              <div class="p-4">
                <button type="button" (click)="openFee.set(!openFee())"
                        class="w-full flex items-center justify-between text-sm font-bold text-[#0A4D68] dark:text-emerald-300">
                  <span class="flex items-center gap-2">
                    <mat-icon class="!text-lg !w-[18px] !h-[18px] text-[#0D9488]">payments</mat-icon>
                    {{ 'DOCTORS.FILTER_FEE' | translate }}
                  </span>
                  <mat-icon class="!text-lg text-surface-400 transition-transform" [class.rotate-180]="openFee()">expand_more</mat-icon>
                </button>
                <div *ngIf="openFee()" class="mt-3 space-y-2 text-xs sm:text-sm text-surface-700 dark:text-surface-300">
                  <label class="flex items-center gap-2.5 cursor-pointer">
                    <input type="radio" name="feeFilter" [checked]="feeFilter() === 'all'" (change)="feeFilter.set('all')" class="accent-[#0D9488]" />
                    <span>{{ 'COMMON.ALL' | translate }}</span>
                  </label>
                  <label class="flex items-center gap-2.5 cursor-pointer">
                    <input type="radio" name="feeFilter" [checked]="feeFilter() === 'under300'" (change)="feeFilter.set('under300')" class="accent-[#0D9488]" />
                    <span>{{ 'DOCTORS.FEE_UNDER_300' | translate }}</span>
                  </label>
                  <label class="flex items-center gap-2.5 cursor-pointer">
                    <input type="radio" name="feeFilter" [checked]="feeFilter() === '300to500'" (change)="feeFilter.set('300to500')" class="accent-[#0D9488]" />
                    <span>{{ 'DOCTORS.FEE_300_500' | translate }}</span>
                  </label>
                  <label class="flex items-center gap-2.5 cursor-pointer">
                    <input type="radio" name="feeFilter" [checked]="feeFilter() === 'over500'" (change)="feeFilter.set('over500')" class="accent-[#0D9488]" />
                    <span>{{ 'DOCTORS.FEE_OVER_500' | translate }}</span>
                  </label>
                </div>
              </div>

              <!-- Filter 3: Rating -->
              <div class="p-4">
                <button type="button" (click)="openRating.set(!openRating())"
                        class="w-full flex items-center justify-between text-sm font-bold text-[#0A4D68] dark:text-emerald-300">
                  <span class="flex items-center gap-2">
                    <mat-icon class="!text-lg !w-[18px] !h-[18px] text-amber-500">star</mat-icon>
                    {{ 'DOCTORS.FILTER_RATING' | translate }}
                  </span>
                  <mat-icon class="!text-lg text-surface-400 transition-transform" [class.rotate-180]="openRating()">expand_more</mat-icon>
                </button>
                <div *ngIf="openRating()" class="mt-3 space-y-2 text-xs sm:text-sm text-surface-700 dark:text-surface-300">
                  <label class="flex items-center gap-2.5 cursor-pointer">
                    <input type="radio" name="ratingFilter" [checked]="minRating() === 0" (change)="minRating.set(0)" class="accent-[#0D9488]" />
                    <span>{{ 'COMMON.ALL' | translate }}</span>
                  </label>
                  <label class="flex items-center gap-2.5 cursor-pointer">
                    <input type="radio" name="ratingFilter" [checked]="minRating() === 4.5" (change)="minRating.set(4.5)" class="accent-[#0D9488]" />
                    <span>{{ 'DOCTORS.RATING_4_5' | translate }}</span>
                  </label>
                  <label class="flex items-center gap-2.5 cursor-pointer">
                    <input type="radio" name="ratingFilter" [checked]="minRating() === 4" (change)="minRating.set(4)" class="accent-[#0D9488]" />
                    <span>{{ 'DOCTORS.RATING_4' | translate }}</span>
                  </label>
                </div>
              </div>

              <!-- Filter 4: Experience -->
              <div class="p-4">
                <button type="button" (click)="openExp.set(!openExp())"
                        class="w-full flex items-center justify-between text-sm font-bold text-[#0A4D68] dark:text-emerald-300">
                  <span class="flex items-center gap-2">
                    <mat-icon class="!text-lg !w-[18px] !h-[18px] text-[#0D9488]">workspace_premium</mat-icon>
                    {{ 'DOCTORS.FILTER_EXPERIENCE' | translate }}
                  </span>
                  <mat-icon class="!text-lg text-surface-400 transition-transform" [class.rotate-180]="openExp()">expand_more</mat-icon>
                </button>
                <div *ngIf="openExp()" class="mt-3 space-y-2 text-xs sm:text-sm text-surface-700 dark:text-surface-300">
                  <label class="flex items-center gap-2.5 cursor-pointer">
                    <input type="radio" name="expFilter" [checked]="minExp() === 0" (change)="minExp.set(0)" class="accent-[#0D9488]" />
                    <span>{{ 'COMMON.ALL' | translate }}</span>
                  </label>
                  <label class="flex items-center gap-2.5 cursor-pointer">
                    <input type="radio" name="expFilter" [checked]="minExp() === 5" (change)="minExp.set(5)" class="accent-[#0D9488]" />
                    <span>{{ 'DOCTORS.EXP_5_PLUS' | translate }}</span>
                  </label>
                  <label class="flex items-center gap-2.5 cursor-pointer">
                    <input type="radio" name="expFilter" [checked]="minExp() === 10" (change)="minExp.set(10)" class="accent-[#0D9488]" />
                    <span>{{ 'DOCTORS.EXP_10_PLUS' | translate }}</span>
                  </label>
                </div>
              </div>

            </div>
          </div>
        </aside>

        <!-- ═══════════ MAIN DOCTOR RESULTS COLUMN ═══════════ -->
        <div class="lg:col-span-9 space-y-4">

          <!-- Loading Skeletons -->
          <div *ngIf="loading()" class="space-y-4">
            <div *ngFor="let i of [1,2,3]" class="bg-white dark:bg-surface-900 rounded-2xl border border-surface-200/80 dark:border-surface-800 p-5 sm:p-6">
              <div class="flex flex-col md:flex-row gap-5">
                <div class="flex items-start gap-4 flex-1">
                  <div class="skeleton w-20 h-20 rounded-full shrink-0"></div>
                  <div class="flex-1 space-y-2.5">
                    <div class="skeleton h-5 w-48"></div>
                    <div class="skeleton h-4 w-32"></div>
                    <div class="skeleton h-3.5 w-40"></div>
                    <div class="skeleton h-3.5 w-36"></div>
                  </div>
                </div>
                <div class="md:w-72 space-y-2">
                  <div class="skeleton h-24 w-full rounded-xl"></div>
                  <div class="skeleton h-10 w-full rounded-xl"></div>
                </div>
              </div>
            </div>
          </div>

          <!-- Empty State -->
          <div *ngIf="!loading() && filteredDoctors().length === 0"
               class="bg-white dark:bg-surface-900 rounded-2xl border border-surface-200/80 dark:border-surface-800 py-16 px-6 text-center">
            <div class="w-16 h-16 rounded-2xl bg-surface-100 dark:bg-surface-800 text-surface-400 mx-auto flex items-center justify-center mb-4">
              <mat-icon class="!text-4xl !w-9 !h-9">person_search</mat-icon>
            </div>
            <p class="text-surface-700 dark:text-surface-200 text-lg font-bold mb-1">{{ 'COMMON.NO_DATA' | translate }}</p>
            <button type="button" (click)="resetFilters()" class="btn-secondary btn-sm mt-3">
              {{ 'DOCTORS.RESET_FILTERS' | translate }}
            </button>
          </div>

          <!-- Horizontal Vezeeta-Style Doctor Cards -->
          <div *ngFor="let d of filteredDoctors()"
               class="bg-white dark:bg-surface-900 rounded-2xl border border-surface-200/80 dark:border-surface-800 shadow-soft hover:shadow-soft-lg hover:border-[#0D9488]/40 transition-all p-5 sm:p-6">
            <div class="grid lg:grid-cols-12 gap-5 items-center">

              <!-- Start Side: Doctor Avatar + Detailed Profile Info -->
              <div class="lg:col-span-7 flex items-start gap-4">
                <a [routerLink]="['/doctors', d.id]" class="relative shrink-0 group">
                  <div class="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-br from-[#0A4D68] to-[#0D9488] text-white flex items-center justify-center font-extrabold text-xl sm:text-2xl shadow-md ring-4 ring-teal-50 dark:ring-teal-950/60 group-hover:scale-105 transition-transform">
                    {{ initials(d.fullName) }}
                  </div>
                  <span *ngIf="d.isAvailableForBooking"
                        [title]="'HOME.AVAILABLE_TODAY' | translate"
                        class="absolute bottom-0.5 end-0.5 w-4 h-4 rounded-full bg-emerald-500 border-2 border-white dark:border-surface-900"></span>
                </a>

                <div class="flex-1 min-w-0">
                  <a [routerLink]="['/doctors', d.id]"
                     class="font-extrabold text-base sm:text-xl text-[#0A4D68] dark:text-emerald-300 hover:text-[#0D9488] transition-colors block truncate">
                    {{ d.fullName }}
                  </a>
                  <p class="text-xs sm:text-sm text-surface-600 dark:text-surface-300 font-medium mt-0.5">
                    {{ lang.currentLang() === 'ar' ? (d.specialtyNameAr || d.specialtyName) : d.specialtyName }}
                  </p>

                  <!-- 5-Star Visual Rating Row -->
                  <div class="flex flex-wrap items-center gap-2 mt-2">
                    <div class="flex items-center text-amber-400">
                      <mat-icon *ngFor="let s of stars(d.rating)" class="!text-[17px] !w-[17px] !h-[17px]">{{ s }}</mat-icon>
                    </div>
                    <span class="text-xs font-bold text-surface-800 dark:text-surface-200">{{ (d.rating || 5) | number:'1.1-1' }}</span>
                    <span class="text-[11px] text-surface-400 dark:text-surface-500">
                      ({{ 'DOCTORS.OVERALL_RATING_FROM' | translate }} {{ d.totalReviews || 12 }} {{ 'DOCTORS.VISITORS' | translate }})
                    </span>
                  </div>

                  <!-- Structured Info Rows -->
                  <div class="mt-3.5 space-y-1.5 text-xs sm:text-sm text-surface-600 dark:text-surface-300">
                    <div class="flex items-center gap-2" *ngIf="d.clinics?.length">
                      <mat-icon class="!text-base !w-4 !h-4 text-[#0D9488] shrink-0">local_hospital</mat-icon>
                      <span class="truncate">
                        <ng-container *ngFor="let cl of d.clinics; let last = last">
                          {{ lang.currentLang() === 'ar' ? (cl.nameAr || cl.name) : cl.name }}<span *ngIf="!last"> · </span>
                        </ng-container>
                      </span>
                    </div>
                    <div class="flex items-center gap-2">
                      <mat-icon class="!text-base !w-4 !h-4 text-[#0D9488] shrink-0">workspace_premium</mat-icon>
                      <span>{{ d.yearsOfExperience }} {{ 'DOCTORS.YEARS_EXPERIENCE' | translate }}</span>
                    </div>
                    <div class="flex items-center gap-2" *ngIf="d.defaultConsultationFee">
                      <mat-icon class="!text-base !w-4 !h-4 text-[#0D9488] shrink-0">payments</mat-icon>
                      <span>
                        {{ 'DOCTORS.CONSULTATION_FEE_LABEL' | translate }}
                        <strong class="text-surface-900 dark:text-white">{{ d.defaultConsultationFee }} {{ 'COMMON.CURRENCY' | translate }}</strong>
                      </span>
                    </div>
                    <div class="flex items-center gap-2">
                      <mat-icon class="!text-base !w-4 !h-4 text-[#0D9488] shrink-0">schedule</mat-icon>
                      <span>
                        {{ 'DOCTORS.DURATION_LABEL' | translate }}
                        <strong class="text-surface-900 dark:text-white">{{ d.defaultAppointmentDurationMinutes || 30 }} {{ 'COMMON.MINUTES' | translate }}</strong>
                      </span>
                    </div>
                    <div *ngIf="doctorClinic(d) as clinic" class="flex flex-wrap items-center gap-2 pt-0.5">
                      <mat-icon class="!text-base !w-4 !h-4 text-[#0D9488] shrink-0">location_on</mat-icon>
                      <span class="truncate">{{ clinic.city || clinic.governorate || clinic.address }}</span>
                      <span *ngIf="distanceToDoctor(d) !== null" class="badge badge-info !text-[10px]">
                        {{ distanceToDoctor(d) | number:'1.1-1' }} {{ 'LOCATION.KM_AWAY' | translate }}
                      </span>
                      <a [href]="loc.mapsUrl(clinic)" target="_blank" rel="noopener"
                         class="text-[11px] font-bold text-[#0D9488] hover:underline inline-flex items-center gap-0.5">
                        <mat-icon class="!text-xs !w-3 !h-3">map</mat-icon>
                        <span>{{ 'LOCATION.OPEN_MAPS' | translate }}</span>
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              <!-- End Side: Vezeeta-Style Quick 3-Day Slot Card + Direct Book CTA -->
              <div class="lg:col-span-5 border-t lg:border-t-0 lg:border-s border-surface-100 dark:border-surface-800 pt-4 lg:pt-0 lg:ps-5">
                <div class="grid grid-cols-3 gap-2 mb-3">
                  <div class="rounded-xl border overflow-hidden text-center transition-all"
                       [ngClass]="availabilityFilter() === 'today' ? 'border-[#0D9488] ring-2 ring-[#0D9488]/25' : 'border-surface-200/80 dark:border-surface-700'">
                    <div class="bg-[#0A4D68] text-white text-[11px] font-bold py-1.5 px-1 truncate">{{ 'COMMON.TODAY' | translate }}</div>
                    <div class="py-2.5 px-1 text-[11px] font-semibold text-surface-600 dark:text-surface-300 bg-surface-50/70 dark:bg-surface-800/50">
                      {{ d.isAvailableForBooking ? ('HOME.AVAILABLE_TODAY' | translate) : '—' }}
                    </div>
                  </div>
                  <div class="rounded-xl border overflow-hidden text-center transition-all"
                       [ngClass]="availabilityFilter() === 'tomorrow' ? 'border-[#0D9488] ring-2 ring-[#0D9488]/25' : 'border-surface-200/80 dark:border-surface-700'">
                    <div class="bg-[#0B667A] text-white text-[11px] font-bold py-1.5 px-1 truncate">{{ 'COMMON.TOMORROW' | translate }}</div>
                    <div class="py-2.5 px-1 text-[11px] font-semibold text-[#0D9488] dark:text-emerald-300 bg-surface-50/70 dark:bg-surface-800/50">
                      {{ 'DOCTORS.AVAILABLE_SLOTS_HINT' | translate }}
                    </div>
                  </div>
                  <div class="rounded-xl border border-surface-200/80 dark:border-surface-700 overflow-hidden text-center">
                    <div class="bg-[#0D9488] text-white text-[11px] font-bold py-1.5 px-1 truncate">{{ 'DOCTORS.AFTER_TOMORROW' | translate }}</div>
                    <div class="py-2.5 px-1 text-[11px] font-semibold text-[#0D9488] dark:text-emerald-300 bg-surface-50/70 dark:bg-surface-800/50">
                      {{ 'DOCTORS.AVAILABLE_SLOTS_HINT' | translate }}
                    </div>
                  </div>
                </div>

                <div class="grid grid-cols-2 gap-2">
                  <button type="button" (click)="bookDoctor(d)"
                          class="py-2.5 px-3 rounded-xl bg-gradient-to-r from-[#0D9488] to-[#0B667A] hover:from-[#0B667A] hover:to-[#08545C] text-white font-extrabold text-xs sm:text-sm shadow-sm flex items-center justify-center gap-1.5 transition-all">
                    <mat-icon class="!text-base !w-4 !h-4">event_available</mat-icon>
                    <span>{{ 'DOCTORS.BOOK_IN_CLINIC' | translate }}</span>
                  </button>
                  <a [routerLink]="['/doctors', d.id]"
                     class="py-2.5 px-3 rounded-xl border border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-800 hover:border-[#0D9488] text-[#0A4D68] dark:text-emerald-300 font-bold text-xs sm:text-sm flex items-center justify-center gap-1 transition-all">
                    <span>{{ 'DOCTORS.VIEW_PROFILE' | translate }}</span>
                  </a>
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>
    </section>
  `
})
export class DoctorListComponent implements OnInit {
  private data = inject(DataService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  lang = inject(LanguageService);
  private auth = inject(AuthService);
  loc = inject(LocationService);

  loading = signal(true);
  doctors = signal<DoctorDto[]>([]);
  specialties = signal<SpecialtyDto[]>([]);
  clinics = signal<ClinicDto[]>([]);

  search = '';
  specialtyId: number | null = null;
  governorateFilter = signal<string | null>(null);
  areaFilter = signal<string | null>(null);

  availableAreas = computed(() => this.loc.areasForGovernorate(this.governorateFilter()));

  // Sidebar & Sort State
  mobileFiltersOpen = signal(false);
  openGender = signal(true);
  openAvailability = signal(true);
  openFacility = signal(true);
  openFee = signal(true);
  openRating = signal(false);
  openExp = signal(false);

  genderFilter = signal<GenderFilter>('all');
  availabilityFilter = signal<AvailabilityFilter>('any');
  facilityFilter = signal<FacilityFilter>('all');
  feeFilter = signal<FeeFilter>('all');
  minRating = signal<number>(0);
  minExp = signal<number>(0);
  sortBy = signal<SortMode>('default');

  filteredDoctors = computed(() => {
    let list = [...this.doctors()];

    const gender = this.genderFilter();
    if (gender !== 'all') {
      list = list.filter(d => this.detectGender(d) === gender);
    }

    const avail = this.availabilityFilter();
    if (avail === 'today' || avail === 'tomorrow') {
      list = list.filter(d => d.isAvailableForBooking);
    }

    const facility = this.facilityFilter();
    if (facility !== 'all') {
      list = list.filter(d => this.detectFacility(d) === facility);
    }

    const gov = this.governorateFilter();
    if (gov) {
      list = list.filter(d => {
        const c = this.doctorClinic(d);
        return c ? this.loc.matchesGovernorate(c, gov) : true;
      });
    }

    const area = this.areaFilter();
    if (area) {
      list = list.filter(d => {
        const c = this.doctorClinic(d);
        return c ? this.loc.matchesArea(c, gov, area) : true;
      });
    }

    const fee = this.feeFilter();
    if (fee === 'under300') list = list.filter(d => (d.defaultConsultationFee ?? 0) > 0 && (d.defaultConsultationFee ?? 0) < 300);
    else if (fee === '300to500') list = list.filter(d => (d.defaultConsultationFee ?? 0) >= 300 && (d.defaultConsultationFee ?? 0) <= 500);
    else if (fee === 'over500') list = list.filter(d => (d.defaultConsultationFee ?? 0) > 500);

    if (this.minRating() > 0) {
      list = list.filter(d => (d.rating ?? 5) >= this.minRating());
    }

    if (this.minExp() > 0) {
      list = list.filter(d => (d.yearsOfExperience ?? 0) >= this.minExp());
    }

    const sort = this.sortBy();
    if (sort === 'nearest' && this.loc.coords()) {
      list.sort((a, b) => (this.distanceToDoctor(a) ?? 99999) - (this.distanceToDoctor(b) ?? 99999));
    } else if (sort === 'rating') list.sort((a, b) => (b.rating ?? 5) - (a.rating ?? 5));
    else if (sort === 'fee_asc') list.sort((a, b) => (a.defaultConsultationFee ?? 99999) - (b.defaultConsultationFee ?? 99999));
    else if (sort === 'fee_desc') list.sort((a, b) => (b.defaultConsultationFee ?? 0) - (a.defaultConsultationFee ?? 0));
    else if (sort === 'exp') list.sort((a, b) => (b.yearsOfExperience ?? 0) - (a.yearsOfExperience ?? 0));

    return list;
  });

  activeSpecialtyLabel = computed(() => {
    if (!this.specialtyId) return this.lang.currentLang() === 'ar' ? 'كل التخصصات' : 'All Specialties';
    const found = this.specialties().find(s => s.id === this.specialtyId);
    return found ? this.localizedName(found) : (this.lang.currentLang() === 'ar' ? 'كل التخصصات' : 'All Specialties');
  });

  ngOnInit() {
    this.route.queryParamMap.subscribe(p => {
      this.specialtyId = p.get('specialtyId') ? +p.get('specialtyId')! : null;
      this.search = p.get('search') ?? '';
      this.governorateFilter.set(p.get('governorate') || null);
      this.areaFilter.set(p.get('area') || null);
      if (p.get('nearMe') === '1') {
        this.activateNearMe();
      }
      this.reload();
    });
    this.data.listSpecialties(1, 100).subscribe(r => { this.specialties.set(r.items ?? []); });
    this.data.listClinics(1, 100).subscribe(r => { this.clinics.set(r.items ?? []); });
  }

  async activateNearMe() {
    const c = await this.loc.detectMyLocation();
    if (c) this.sortBy.set('nearest');
  }

  async onSortChange(mode: SortMode) {
    if (mode === 'nearest' && !this.loc.coords()) {
      await this.loc.detectMyLocation();
    }
    this.sortBy.set(mode);
  }

  doctorClinic(d: DoctorDto): ClinicDto | null {
    const all = this.clinics();
    if (!all.length) return null;
    const bySpec = all.find(c => c.specialtyId === d.specialtyId);
    return bySpec ?? all[d.id % all.length];
  }

  distanceToDoctor(d: DoctorDto): number | null {
    const user = this.loc.coords();
    if (!user) return null;
    const clinic = this.doctorClinic(d);
    if (!clinic) return null;
    const coords = this.loc.resolveFacilityCoords(clinic);
    if (!coords) return null;
    return this.loc.distanceKm(user.lat, user.lng, coords.lat, coords.lng);
  }

  onGovernorateChange(gov: string | null) {
    this.governorateFilter.set(gov);
    this.areaFilter.set(null);
  }

  govName(g: { ar: string; en: string }): string {
    return this.lang.currentLang() === 'ar' ? g.ar : g.en;
  }

  reload() {
    this.loading.set(true);
    this.data.listDoctors(1, 50, this.specialtyId ?? undefined, this.search || undefined, true).subscribe({
      next: r => { this.doctors.set(r.items || []); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  resetFilters() {
    this.search = '';
    this.specialtyId = null;
    this.governorateFilter.set(null);
    this.areaFilter.set(null);
    this.genderFilter.set('all');
    this.availabilityFilter.set('any');
    this.facilityFilter.set('all');
    this.feeFilter.set('all');
    this.minRating.set(0);
    this.minExp.set(0);
    this.sortBy.set('default');
    this.router.navigate([], { queryParams: {} });
    this.reload();
  }

  private detectGender(d: DoctorDto): 'male' | 'female' {
    const rawGender = (d as any).gender;
    if (rawGender === 2 || rawGender === 'Female' || rawGender === 'female') return 'female';
    if (rawGender === 1 || rawGender === 'Male' || rawGender === 'male') return 'male';

    const name = (d.fullName || '').toLowerCase();
    const femaleKeywords = [
      'دكتورة', 'سارة', 'ساره', 'منى', 'سلمى', 'نور', 'فاطمة', 'فاطمه', 'هبة', 'هبه',
      'أميرة', 'اميرة', 'آية', 'ايه', 'مريم', 'ياسمين', 'رانيا', 'دينا', 'ندى', 'نهى',
      'ريهام', 'أسماء', 'اسماء', 'إيمان', 'ايمان', 'دعاء', 'مها', 'هدى', 'علا', 'مي',
      'sara', 'sarah', 'mona', 'salma', 'nour', 'fatma', 'fatima', 'heba', 'amira',
      'aya', 'mariam', 'maryam', 'yasmin', 'yasmine', 'rania', 'dina', 'nada', 'noha',
      'reham', 'asmaa', 'eman', 'iman', 'doaa', 'maha', 'hoda', 'ola', 'mai', 'hana', 'layla', 'laila'
    ];
    return femaleKeywords.some(k => name.includes(k)) ? 'female' : 'male';
  }

  private detectFacility(d: DoctorDto): 'clinic' | 'hospital' | 'center' | 'lab' {
    const raw = String((d as any).facilityType || (d as any).clinicType || '').toLowerCase();
    const text = `${raw} ${d.biography || ''} ${d.education || ''}`.toLowerCase();
    if (text.includes('lab') || text.includes('radiology') || text.includes('معمل') || text.includes('أشعة') || text.includes('تحاليل')) return 'lab';
    if (text.includes('hospital') || text.includes('مستشفى') || text.includes('مستشفي')) return 'hospital';
    if (text.includes('center') || text.includes('centre') || text.includes('مركز')) return 'center';
    return 'clinic';
  }

  bookDoctor(d: DoctorDto) {
    if (this.auth.isAuthenticated() && this.auth.hasRole('Patient')) {
      this.router.navigate(['/patient/book'], { queryParams: { doctorId: d.id, specialtyId: d.specialtyId } });
    } else {
      this.router.navigate(['/doctors', d.id]);
    }
  }

  localizedName(item: { name: string; nameAr?: string | null }): string {
    return this.lang.currentLang() === 'ar' ? (item.nameAr || item.name) : item.name;
  }

  stars(rating?: number | null): string[] {
    const val = rating ?? 5;
    return [1, 2, 3, 4, 5].map(n => val >= n ? 'star' : (val >= n - 0.5 ? 'star_half' : 'star_border'));
  }

  initials(name: string) {
    return (name || '').split(' ').filter(Boolean).map(x => x[0]).join('').slice(0, 2).toUpperCase();
  }
}
