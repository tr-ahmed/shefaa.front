import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { TranslateModule } from '@ngx-translate/core';
import { DataService } from '../../core/services/data.service';
import { LanguageService } from '../../core/services/language.service';
import { LocationService } from '../../core/services/location.service';
import { ClinicDto, DoctorDto, SpecialtyDto } from '../../core/models';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, MatIconModule, MatButtonModule, TranslateModule],
  template: `
    <!-- ═══════════════════════════════════════════════════════════════════ -->
    <!-- HERO SECTION (Multi-Image Smooth Slider + High-Contrast Text)       -->
    <!-- ═══════════════════════════════════════════════════════════════════ -->
    <section class="relative min-h-[520px] sm:min-h-[560px] lg:min-h-[600px] flex flex-col justify-between overflow-hidden bg-[#062C3D]">

      <!-- Crossfade Background Image Slides -->
      <div *ngFor="let slide of heroSlides; let i = index"
           class="absolute inset-0 transition-opacity duration-1000 ease-in-out"
           [ngClass]="i === currentSlide() ? 'opacity-100' : 'opacity-0 pointer-events-none'">
        <img [src]="slide.image"
             alt=""
             class="w-full h-full object-cover transition-transform duration-[6000ms] ease-out"
             [ngClass]="[slide.position, i === currentSlide() ? 'scale-100' : 'scale-105']" />
      </div>

      <!-- Light Edge-Only Scrim (Photos stay 100% bright & vivid in center, text stays crisp) -->
      <div class="absolute inset-0 bg-gradient-to-b from-[#062C3D]/55 via-black/10 to-[#062C3D]/45 pointer-events-none"></div>

      <!-- Subtle Prev / Next Slider Controls (Desktop) -->
      <button type="button" (click)="prevSlide()"
              aria-label="Previous slide"
              class="hidden md:flex absolute start-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/25 hover:bg-black/45 backdrop-blur-md border border-white/20 text-white items-center justify-center transition-all">
        <mat-icon class="rtl:rotate-180">chevron_left</mat-icon>
      </button>
      <button type="button" (click)="nextSlide()"
              aria-label="Next slide"
              class="hidden md:flex absolute end-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/25 hover:bg-black/45 backdrop-blur-md border border-white/20 text-white items-center justify-center transition-all">
        <mat-icon class="rtl:rotate-180">chevron_right</mat-icon>
      </button>

      <!-- Hero Content Container -->
      <div class="relative z-10 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14 pb-6 flex-1 flex flex-col justify-center">

        <!-- Hero Headline (Crisp High-Contrast White) -->
        <div class="max-w-3xl mb-8 sm:mb-10">
          <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-white text-xs sm:text-sm font-bold shadow-sm mb-4">
            <mat-icon class="!text-base !w-4 !h-4 text-emerald-300">verified_user</mat-icon>
            <span>{{ 'HOME.HERO_BADGE' | translate }}</span>
          </div>
          <h1 class="text-3xl sm:text-4xl lg:text-[52px] font-extrabold text-white leading-[1.2] tracking-tight"
              style="text-shadow: 0 2px 16px rgba(0,0,0,0.35);">
            {{ 'HOME.HERO_MAIN_LINE' | translate }}
          </h1>
          <p class="text-sm sm:text-base lg:text-lg text-white/90 mt-3 max-w-2xl font-medium leading-relaxed"
             style="text-shadow: 0 1px 10px rgba(0,0,0,0.3);">
            {{ 'HOME.HERO_SUBTITLE' | translate }}
          </p>
        </div>

        <!-- Iconic Floating Tabbed Search Card -->
        <div class="w-full max-w-5xl mx-auto bg-white dark:bg-surface-900 rounded-2xl shadow-2xl shadow-[#0A4D68]/20 border border-white/80 dark:border-surface-700/80 overflow-hidden">

          <!-- Card Tabs -->
          <div class="grid grid-cols-2 border-b border-surface-100 dark:border-surface-800 bg-surface-50/50 dark:bg-surface-900">
            <button type="button"
                    (click)="activeTab.set('doctor')"
                    class="flex items-center justify-center gap-3 py-4 px-4 sm:px-6 transition-all border-b-[3px] text-start"
                    [ngClass]="activeTab() === 'doctor'
                      ? 'border-[#0D9488] bg-white dark:bg-surface-800/80 text-[#0A4D68] dark:text-emerald-300'
                      : 'border-transparent text-surface-500 dark:text-surface-400 hover:bg-white/60 dark:hover:bg-surface-800/40'">
              <div class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors"
                   [ngClass]="activeTab() === 'doctor'
                     ? 'bg-[#0D9488]/12 text-[#0D9488] dark:bg-[#0B1F2E]/50 dark:text-emerald-300'
                     : 'bg-surface-100 dark:bg-surface-800 text-surface-400'">
                <mat-icon class="!text-2xl">event_available</mat-icon>
              </div>
              <div class="min-w-0">
                <div class="font-extrabold text-sm sm:text-base leading-tight truncate">{{ 'HOME.TAB_BOOK_DOCTOR' | translate }}</div>
                <div class="text-[11px] sm:text-xs text-surface-400 dark:text-surface-400 hidden sm:block truncate mt-0.5">{{ 'HOME.TAB_BOOK_DOCTOR_SUB' | translate }}</div>
              </div>
            </button>

            <button type="button"
                    (click)="activeTab.set('clinic')"
                    class="flex items-center justify-center gap-3 py-4 px-4 sm:px-6 transition-all border-b-[3px] text-start"
                    [ngClass]="activeTab() === 'clinic'
                      ? 'border-[#0D9488] bg-white dark:bg-surface-800/80 text-[#0A4D68] dark:text-emerald-300'
                      : 'border-transparent text-surface-500 dark:text-surface-400 hover:bg-white/60 dark:hover:bg-surface-800/40'">
              <div class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors"
                   [ngClass]="activeTab() === 'clinic'
                     ? 'bg-[#0D9488]/12 text-[#0D9488] dark:bg-[#0B1F2E]/50 dark:text-emerald-300'
                     : 'bg-surface-100 dark:bg-surface-800 text-surface-400'">
                <mat-icon class="!text-2xl">local_hospital</mat-icon>
              </div>
              <div class="min-w-0">
                <div class="font-extrabold text-sm sm:text-base leading-tight truncate">{{ 'HOME.TAB_BROWSE_CLINICS' | translate }}</div>
                <div class="text-[11px] sm:text-xs text-surface-400 dark:text-surface-400 hidden sm:block truncate mt-0.5">{{ 'HOME.TAB_BROWSE_CLINICS_SUB' | translate }}</div>
              </div>
            </button>
          </div>

          <!-- Tab 1: Book a Doctor Search Bar -->
          <form *ngIf="activeTab() === 'doctor'" (ngSubmit)="onDoctorSearch()" class="p-3 sm:p-4">
            <div class="grid grid-cols-1 md:grid-cols-12 gap-2.5 md:gap-0 md:divide-x md:rtl:divide-x-reverse divide-surface-200 dark:divide-surface-700 items-stretch bg-white dark:bg-surface-900">

              <!-- Specialty Selector -->
              <div class="md:col-span-3 px-3 py-2 flex flex-col justify-center rounded-xl md:rounded-none bg-surface-50/70 md:bg-transparent dark:bg-surface-800/60 md:dark:bg-transparent">
                <label class="text-[11px] font-semibold text-surface-400 dark:text-surface-400 mb-0.5 ps-7">
                  {{ 'HOME.FIELD_SPECIALTY_LABEL' | translate }}
                </label>
                <div class="relative flex items-center">
                  <mat-icon class="text-[#0D9488] !text-xl !w-5 !h-5 shrink-0 me-2">medical_services</mat-icon>
                  <select [(ngModel)]="selectedSpecialtyId"
                          name="selectedSpecialtyId"
                          class="w-full bg-transparent text-sm font-bold text-[#0A4D68] dark:text-white focus:outline-none appearance-none cursor-pointer pe-6">
                    <option [ngValue]="null" class="text-surface-900">{{ 'HOME.FIELD_SPECIALTY_PH' | translate }}</option>
                    <option *ngFor="let s of specialties()" [ngValue]="s.id" class="text-surface-900">{{ localizedName(s) }}</option>
                  </select>
                  <mat-icon class="pointer-events-none absolute end-0 text-surface-400 !text-lg">expand_more</mat-icon>
                </div>
              </div>

              <!-- Governorate Selector -->
              <div class="md:col-span-2 px-3 py-2 flex flex-col justify-center rounded-xl md:rounded-none bg-surface-50/70 md:bg-transparent dark:bg-surface-800/60 md:dark:bg-transparent">
                <label class="text-[11px] font-semibold text-surface-400 dark:text-surface-400 mb-0.5 ps-7">
                  {{ 'LOCATION.GOVERNORATE_LABEL' | translate }}
                </label>
                <div class="relative flex items-center">
                  <mat-icon class="text-[#0D9488] !text-xl !w-5 !h-5 shrink-0 me-2">location_on</mat-icon>
                  <select [(ngModel)]="selectedGovernorate"
                          (ngModelChange)="onGovernorateChange()"
                          name="selectedGovernorate"
                          class="w-full bg-transparent text-sm font-bold text-[#0A4D68] dark:text-white focus:outline-none appearance-none cursor-pointer pe-6">
                    <option [ngValue]="null" class="text-surface-900">{{ 'LOCATION.ALL_GOVERNORATES' | translate }}</option>
                    <option *ngFor="let g of loc.governorates" [ngValue]="g.key" class="text-surface-900">{{ govName(g) }}</option>
                  </select>
                  <mat-icon class="pointer-events-none absolute end-0 text-surface-400 !text-lg">expand_more</mat-icon>
                </div>
              </div>

              <!-- District / Area Selector -->
              <div class="md:col-span-2 px-3 py-2 flex flex-col justify-center rounded-xl md:rounded-none bg-surface-50/70 md:bg-transparent dark:bg-surface-800/60 md:dark:bg-transparent">
                <label class="text-[11px] font-semibold text-surface-400 dark:text-surface-400 mb-0.5 ps-7">
                  {{ 'LOCATION.AREA_LABEL' | translate }}
                </label>
                <div class="relative flex items-center">
                  <mat-icon class="text-[#0D9488] !text-xl !w-5 !h-5 shrink-0 me-2">place</mat-icon>
                  <select [(ngModel)]="selectedArea"
                          name="selectedArea"
                          [disabled]="!selectedGovernorate"
                          class="w-full bg-transparent text-sm font-bold text-[#0A4D68] dark:text-white focus:outline-none appearance-none cursor-pointer pe-6 disabled:opacity-50 disabled:cursor-not-allowed">
                    <option [ngValue]="null" class="text-surface-900">{{ 'LOCATION.ALL_AREAS' | translate }}</option>
                    <option *ngFor="let a of availableAreas()" [ngValue]="a.key" class="text-surface-900">{{ govName(a) }}</option>
                  </select>
                  <mat-icon class="pointer-events-none absolute end-0 text-surface-400 !text-lg">expand_more</mat-icon>
                </div>
              </div>

              <!-- Doctor Name Input -->
              <div class="md:col-span-3 px-3 py-2 flex flex-col justify-center rounded-xl md:rounded-none bg-surface-50/70 md:bg-transparent dark:bg-surface-800/60 md:dark:bg-transparent">
                <label class="text-[11px] font-semibold text-surface-400 dark:text-surface-400 mb-0.5 ps-7">
                  {{ 'HOME.FIELD_DOCTOR_LABEL' | translate }}
                </label>
                <div class="flex items-center">
                  <mat-icon class="text-[#0D9488] !text-xl !w-5 !h-5 shrink-0 me-2">person_search</mat-icon>
                  <input [(ngModel)]="searchQuery"
                         name="searchQuery"
                         type="search"
                         [placeholder]="'HOME.FIELD_DOCTOR_PH' | translate"
                         class="w-full bg-transparent text-sm font-semibold text-surface-900 dark:text-white placeholder:text-surface-400 placeholder:font-normal focus:outline-none" />
                </div>
              </div>

              <!-- Search CTA Button -->
              <div class="md:col-span-2 md:ps-3 flex items-stretch">
                <button type="submit"
                        class="w-full py-3.5 px-5 rounded-xl bg-gradient-to-r from-[#0D9488] to-[#0B667A] hover:from-[#0B667A] hover:to-[#08545C] text-white font-bold text-base shadow-lg shadow-[#0D9488]/30 hover:shadow-xl active:scale-[0.98] transition-all flex items-center justify-center gap-2">
                  <mat-icon class="!text-xl">search</mat-icon>
                  <span>{{ 'HOME.SEARCH_ACTION' | translate }}</span>
                </button>
              </div>
            </div>
          </form>

          <!-- Tab 2: Browse Medical Facilities Search Bar -->
          <form *ngIf="activeTab() === 'clinic'" (ngSubmit)="onClinicSearch()" class="p-3 sm:p-4">
            <div class="grid grid-cols-1 md:grid-cols-12 gap-2.5 md:gap-0 md:divide-x md:rtl:divide-x-reverse divide-surface-200 dark:divide-surface-700 items-stretch">
              <div class="md:col-span-3 px-3 py-2 flex flex-col justify-center rounded-xl md:rounded-none bg-surface-50/70 md:bg-transparent dark:bg-surface-800/60 md:dark:bg-transparent">
                <label class="text-[11px] font-semibold text-surface-400 dark:text-surface-400 mb-0.5 ps-7">
                  {{ 'LOCATION.GOVERNORATE_LABEL' | translate }}
                </label>
                <div class="relative flex items-center">
                  <mat-icon class="text-[#0D9488] !text-xl !w-5 !h-5 shrink-0 me-2">location_on</mat-icon>
                  <select [(ngModel)]="selectedGovernorate"
                          (ngModelChange)="onGovernorateChange()"
                          name="selectedClinicGov"
                          class="w-full bg-transparent text-sm font-bold text-[#0A4D68] dark:text-white focus:outline-none appearance-none cursor-pointer pe-6">
                    <option [ngValue]="null" class="text-surface-900">{{ 'LOCATION.ALL_GOVERNORATES' | translate }}</option>
                    <option *ngFor="let g of loc.governorates" [ngValue]="g.key" class="text-surface-900">{{ govName(g) }}</option>
                  </select>
                  <mat-icon class="pointer-events-none absolute end-0 text-surface-400 !text-lg">expand_more</mat-icon>
                </div>
              </div>
              <div class="md:col-span-3 px-3 py-2 flex flex-col justify-center rounded-xl md:rounded-none bg-surface-50/70 md:bg-transparent dark:bg-surface-800/60 md:dark:bg-transparent">
                <label class="text-[11px] font-semibold text-surface-400 dark:text-surface-400 mb-0.5 ps-7">
                  {{ 'LOCATION.AREA_LABEL' | translate }}
                </label>
                <div class="relative flex items-center">
                  <mat-icon class="text-[#0D9488] !text-xl !w-5 !h-5 shrink-0 me-2">place</mat-icon>
                  <select [(ngModel)]="selectedArea"
                          name="selectedClinicArea"
                          [disabled]="!selectedGovernorate"
                          class="w-full bg-transparent text-sm font-bold text-[#0A4D68] dark:text-white focus:outline-none appearance-none cursor-pointer pe-6 disabled:opacity-50 disabled:cursor-not-allowed">
                    <option [ngValue]="null" class="text-surface-900">{{ 'LOCATION.ALL_AREAS' | translate }}</option>
                    <option *ngFor="let a of availableAreas()" [ngValue]="a.key" class="text-surface-900">{{ govName(a) }}</option>
                  </select>
                  <mat-icon class="pointer-events-none absolute end-0 text-surface-400 !text-lg">expand_more</mat-icon>
                </div>
              </div>
              <div class="md:col-span-4 px-3 py-2 flex flex-col justify-center rounded-xl md:rounded-none bg-surface-50/70 md:bg-transparent dark:bg-surface-800/60 md:dark:bg-transparent">
                <label class="text-[11px] font-semibold text-surface-400 dark:text-surface-400 mb-0.5 ps-7">
                  {{ 'HOME.FIELD_CLINIC_LABEL' | translate }}
                </label>
                <div class="flex items-center">
                  <mat-icon class="text-[#0D9488] !text-xl !w-5 !h-5 shrink-0 me-2">local_hospital</mat-icon>
                  <input [(ngModel)]="clinicQuery"
                         name="clinicQuery"
                         type="search"
                         [placeholder]="'HOME.FIELD_CLINIC_PH' | translate"
                         class="w-full bg-transparent text-sm font-semibold text-surface-900 dark:text-white placeholder:text-surface-400 placeholder:font-normal focus:outline-none" />
                </div>
              </div>
              <div class="md:col-span-2 md:ps-3 flex items-stretch">
                <button type="submit"
                        class="w-full py-3.5 px-5 rounded-xl bg-gradient-to-r from-[#0D9488] to-[#0B667A] hover:from-[#0B667A] hover:to-[#08545C] text-white font-bold text-base shadow-lg shadow-[#0D9488]/30 hover:shadow-xl active:scale-[0.98] transition-all flex items-center justify-center gap-2">
                  <mat-icon class="!text-xl">search</mat-icon>
                  <span>{{ 'HOME.SEARCH_ACTION' | translate }}</span>
                </button>
              </div>
            </div>
          </form>
        </div>

        <!-- Near Me GPS Quick Button + Popular Quick Specialties Strip -->
        <div class="w-full max-w-5xl mx-auto mt-4 flex flex-wrap items-center justify-center sm:justify-start gap-2">
          <button type="button" (click)="searchNearMe()"
                  [disabled]="loc.locating()"
                  class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-extrabold bg-[#0D9488] hover:bg-[#0B667A] text-white shadow-md transition-all">
            <mat-icon class="!text-sm !w-3.5 !h-3.5">my_location</mat-icon>
            <span>{{ (loc.locating() ? 'LOCATION.LOCATING' : 'LOCATION.NEAR_ME') | translate }}</span>
          </button>
          <ng-container *ngIf="specialties().length > 0">
            <span class="text-xs font-bold text-white drop-shadow-sm ms-1">{{ 'HOME.POPULAR_SEARCHES' | translate }}</span>
            <a *ngFor="let s of specialties().slice(0, 4)"
               routerLink="/doctors"
               [queryParams]="{ specialtyId: s.id }"
               class="px-3 py-1 rounded-full text-xs font-semibold bg-white/90 dark:bg-surface-900/85 backdrop-blur-sm text-[#0A4D68] dark:text-emerald-300 hover:bg-[#0D9488] hover:text-white shadow-sm transition-colors">
              {{ localizedName(s) }}
            </a>
          </ng-container>
        </div>
      </div>

      <!-- Slider Dots + Scroll Down Cue -->
      <div class="relative z-10 pb-4 flex flex-col items-center gap-3">
        <div class="flex items-center gap-2">
          <button *ngFor="let slide of heroSlides; let i = index"
                  type="button"
                  (click)="goToSlide(i)"
                  [attr.aria-label]="'Slide ' + (i + 1)"
                  class="h-2 rounded-full transition-all duration-300"
                  [ngClass]="i === currentSlide() ? 'w-8 bg-teal-300' : 'w-2 bg-white/45 hover:bg-white/75'">
          </button>
        </div>
        <button type="button" (click)="scrollToContent()" class="w-9 h-9 rounded-full bg-white/20 hover:bg-white/35 backdrop-blur-sm text-white flex items-center justify-center transition-colors">
          <mat-icon>keyboard_arrow_down</mat-icon>
        </button>
      </div>
    </section>

    <!-- ═══════════════════════════════════════════════════════════════════ -->
    <!-- MAIN CONTENT CANVAS (#F6F9FC)                                       -->
    <!-- ═══════════════════════════════════════════════════════════════════ -->
    <div id="home-services" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10 sm:space-y-12">

      <!-- 1. Shefaa Integrated Services Card (Inspired by Vezeeta's 3-Card Strip, Upgraded) -->
      <section class="bg-white dark:bg-surface-900 rounded-2xl border border-surface-200/70 dark:border-surface-800 shadow-soft p-6 sm:p-8">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
          <div>
            <h2 class="text-xl sm:text-2xl font-extrabold text-surface-900 dark:text-white">
              {{ 'HOME.SERVICES_SECTION_TITLE' | translate }}
            </h2>
            <p class="text-xs sm:text-sm text-surface-500 dark:text-surface-400 mt-0.5">
              {{ 'HOME.WHY_SHEFAA_SUBTITLE' | translate }}
            </p>
          </div>
          <div class="flex items-center gap-4 text-xs sm:text-sm font-bold text-[#0A4D68] dark:text-emerald-300">
            <span class="inline-flex items-center gap-1.5 bg-[#eef9fa] dark:bg-[#0B1F2E]/60 px-3 py-1.5 rounded-xl">
              <mat-icon class="!text-base !w-4 !h-4 text-[#0D9488]">medical_services</mat-icon>
              {{ stats().doctors || '50' }}+ {{ 'NAV.DOCTORS' | translate }}
            </span>
            <span class="inline-flex items-center gap-1.5 bg-sky-50 dark:bg-sky-950/60 px-3 py-1.5 rounded-xl">
              <mat-icon class="!text-base !w-4 !h-4 text-[#0A4D68] dark:text-emerald-400">local_hospital</mat-icon>
              {{ stats().clinics || '15' }}+ {{ 'NAV.CLINICS' | translate }}
            </span>
          </div>
        </div>

        <div class="grid md:grid-cols-3 gap-5">
          <!-- Card 1: Instant Booking -->
          <a routerLink="/doctors"
             class="group rounded-2xl overflow-hidden bg-white dark:bg-surface-800/80 border border-surface-200/80 dark:border-surface-700/80 hover:border-[#0A4D68]/40 hover:shadow-soft-lg hover:-translate-y-0.5 transition-all flex flex-col justify-between">
            <div>
              <div class="relative h-44 sm:h-48 overflow-hidden bg-[#EDF7FA]">
                <img src="assets/images/service-booking.jpg" alt="" loading="lazy"
                     class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div class="absolute inset-0 bg-gradient-to-t from-[#0A4D68]/45 via-transparent to-transparent"></div>
                <div class="absolute bottom-3 start-3 w-10 h-10 rounded-xl bg-white/95 dark:bg-surface-900/90 text-[#0A4D68] dark:text-emerald-300 flex items-center justify-center shadow-md">
                  <mat-icon class="!text-xl">event_available</mat-icon>
                </div>
              </div>
              <div class="p-5 pb-3">
                <h3 class="text-lg font-extrabold text-[#0A4D68] dark:text-emerald-300 mb-1.5">{{ 'HOME.SERVICE_BOOKING_TITLE' | translate }}</h3>
                <p class="text-sm text-surface-600 dark:text-surface-300 leading-relaxed">{{ 'HOME.SERVICE_BOOKING_DESC' | translate }}</p>
              </div>
            </div>
            <div class="px-5 pb-5 pt-2 inline-flex items-center gap-1 text-xs font-bold text-[#0A4D68] dark:text-emerald-300">
              <span>{{ 'HOME.BOOK_NOW' | translate }}</span>
              <mat-icon class="!text-base !w-4 !h-4 rtl:rotate-180 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 transition-transform">arrow_forward</mat-icon>
            </div>
          </a>

          <!-- Card 2: Digital Medical Records -->
          <a routerLink="/auth/login"
             class="group rounded-2xl overflow-hidden bg-white dark:bg-surface-800/80 border border-surface-200/80 dark:border-surface-700/80 hover:border-[#0D9488]/40 hover:shadow-soft-lg hover:-translate-y-0.5 transition-all flex flex-col justify-between">
            <div>
              <div class="relative h-44 sm:h-48 overflow-hidden bg-[#E9F9F6]">
                <img src="assets/images/service-records.jpg" alt="" loading="lazy"
                     class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div class="absolute inset-0 bg-gradient-to-t from-[#0B667A]/45 via-transparent to-transparent"></div>
                <div class="absolute bottom-3 start-3 w-10 h-10 rounded-xl bg-white/95 dark:bg-surface-900/90 text-[#0D9488] dark:text-emerald-300 flex items-center justify-center shadow-md">
                  <mat-icon class="!text-xl">folder_shared</mat-icon>
                </div>
              </div>
              <div class="p-5 pb-3">
                <h3 class="text-lg font-extrabold text-[#0B667A] dark:text-emerald-300 mb-1.5">{{ 'HOME.SERVICE_RECORDS_TITLE' | translate }}</h3>
                <p class="text-sm text-surface-600 dark:text-surface-300 leading-relaxed">{{ 'HOME.SERVICE_RECORDS_DESC' | translate }}</p>
              </div>
            </div>
            <div class="px-5 pb-5 pt-2 inline-flex items-center gap-1 text-xs font-bold text-[#0B667A] dark:text-emerald-300">
              <span>{{ 'NAV.LOGIN' | translate }}</span>
              <mat-icon class="!text-base !w-4 !h-4 rtl:rotate-180 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 transition-transform">arrow_forward</mat-icon>
            </div>
          </a>

          <!-- Card 3: For Doctors & Clinics -->
          <a routerLink="/pricing"
             class="group rounded-2xl overflow-hidden bg-white dark:bg-surface-800/80 border border-surface-200/80 dark:border-surface-700/80 hover:border-indigo-500/40 hover:shadow-soft-lg hover:-translate-y-0.5 transition-all flex flex-col justify-between">
            <div>
              <div class="relative h-44 sm:h-48 overflow-hidden bg-[#EEF2FF]">
                <img src="assets/images/service-partners.jpg" alt="" loading="lazy"
                     class="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500" />
                <div class="absolute inset-0 bg-gradient-to-t from-[#1E3A8A]/45 via-transparent to-transparent"></div>
                <div class="absolute bottom-3 start-3 w-10 h-10 rounded-xl bg-white/95 dark:bg-surface-900/90 text-[#1E40AF] dark:text-indigo-300 flex items-center justify-center shadow-md">
                  <mat-icon class="!text-xl">domain_add</mat-icon>
                </div>
              </div>
              <div class="p-5 pb-3">
                <h3 class="text-lg font-extrabold text-[#1E3A8A] dark:text-indigo-300 mb-1.5">{{ 'HOME.SERVICE_PARTNERS_TITLE' | translate }}</h3>
                <p class="text-sm text-surface-600 dark:text-surface-300 leading-relaxed">{{ 'HOME.SERVICE_PARTNERS_DESC' | translate }}</p>
              </div>
            </div>
            <div class="px-5 pb-5 pt-2 inline-flex items-center gap-1 text-xs font-bold text-[#1E40AF] dark:text-indigo-300">
              <span>{{ 'HOME.JOIN_AS_PROVIDER' | translate }}</span>
              <mat-icon class="!text-base !w-4 !h-4 rtl:rotate-180 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 transition-transform">arrow_forward</mat-icon>
            </div>
          </a>
        </div>
      </section>

      <!-- 2. Featured Specialties -->
      <section class="bg-white dark:bg-surface-900 rounded-2xl border border-surface-200/70 dark:border-surface-800 shadow-soft p-6 sm:p-8">
        <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <h2 class="text-xl sm:text-2xl font-extrabold text-surface-900 dark:text-white">
              {{ 'HOME.FEATURED_SPECIALTIES' | translate }}
            </h2>
            <p class="text-xs sm:text-sm text-surface-500 dark:text-surface-400 mt-0.5">
              {{ 'HOME.SPECIALTIES_SUBTITLE' | translate }}
            </p>
          </div>
          <a routerLink="/doctors" class="inline-flex items-center gap-1 text-sm font-bold text-[#0D9488] hover:text-[#0A4D68] transition-colors self-start sm:self-auto">
            <span>{{ 'HOME.VIEW_ALL' | translate }}</span>
            <mat-icon class="!text-lg !w-[18px] !h-[18px] rtl:rotate-180">arrow_forward</mat-icon>
          </a>
        </div>

        <div *ngIf="loadingSpecialties()" class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5">
          <div *ngFor="let i of [1,2,3,4,5,6]" class="rounded-2xl border border-surface-100 dark:border-surface-800 p-4 flex flex-col items-center gap-2.5">
            <div class="skeleton w-12 h-12 rounded-2xl"></div>
            <div class="skeleton h-3.5 w-20"></div>
            <div class="skeleton h-3 w-12"></div>
          </div>
        </div>

        <div *ngIf="!loadingSpecialties()" class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5">
          <a *ngFor="let s of specialties(); let i = index"
             routerLink="/doctors"
             [queryParams]="{ specialtyId: s.id }"
             class="rounded-2xl border border-surface-100 dark:border-surface-800 bg-surface-50/50 dark:bg-surface-800/40 hover:bg-white dark:hover:bg-surface-800 hover:border-[#0D9488]/40 hover:shadow-soft-md p-4 text-center group flex flex-col items-center transition-all">
            <div class="w-12 h-12 rounded-2xl flex items-center justify-center mb-3 transition-transform duration-200 group-hover:scale-110"
                 [ngClass]="getSpecialtyColor(i)">
              <mat-icon class="!text-2xl">{{ getSpecialtyIcon(s.name) }}</mat-icon>
            </div>
            <div class="font-bold text-sm text-surface-900 dark:text-white group-hover:text-[#0D9488] transition-colors line-clamp-1">
              {{ localizedName(s) }}
            </div>
            <div class="text-xs text-surface-500 dark:text-surface-400 mt-0.5">
              {{ s.doctorsCount }} {{ 'NAV.DOCTORS' | translate }}
            </div>
          </a>
        </div>
      </section>

      <!-- 3. Top Rated Doctors -->
      <section class="bg-white dark:bg-surface-900 rounded-2xl border border-surface-200/70 dark:border-surface-800 shadow-soft p-6 sm:p-8">
        <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <h2 class="text-xl sm:text-2xl font-extrabold text-surface-900 dark:text-white">
              {{ 'HOME.TOP_DOCTORS' | translate }}
            </h2>
            <p class="text-xs sm:text-sm text-surface-500 dark:text-surface-400 mt-0.5">
              {{ 'HOME.DOCTORS_SUBTITLE' | translate }}
            </p>
          </div>
          <a routerLink="/doctors" class="inline-flex items-center gap-1 text-sm font-bold text-[#0D9488] hover:text-[#0A4D68] transition-colors self-start sm:self-auto">
            <span>{{ 'HOME.VIEW_ALL_DOCTORS' | translate }}</span>
            <mat-icon class="!text-lg !w-[18px] !h-[18px] rtl:rotate-180">arrow_forward</mat-icon>
          </a>
        </div>

        <div *ngIf="loadingDoctors()" class="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div *ngFor="let i of [1,2,3,4]" class="rounded-2xl border border-surface-100 dark:border-surface-800 p-5 space-y-4">
            <div class="flex items-center gap-3">
              <div class="skeleton w-14 h-14 rounded-2xl"></div>
              <div class="flex-1 space-y-2">
                <div class="skeleton h-4 w-3/4"></div>
                <div class="skeleton h-3 w-1/2"></div>
              </div>
            </div>
            <div class="skeleton h-9 w-full rounded-xl"></div>
          </div>
        </div>

        <div *ngIf="!loadingDoctors()" class="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <a *ngFor="let d of topDoctors()" [routerLink]="['/doctors', d.id]"
             class="rounded-2xl border border-surface-100 dark:border-surface-800 bg-surface-50/40 dark:bg-surface-800/40 hover:bg-white dark:hover:bg-surface-800 hover:border-[#0D9488]/40 hover:shadow-soft-md p-5 flex flex-col justify-between group transition-all">
            <div>
              <div class="flex items-start gap-3.5">
                <div class="relative shrink-0">
                  <div class="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#0A4D68] to-[#0D9488] text-white flex items-center justify-center font-bold text-lg shadow-sm">
                    {{ initials(d.fullName) }}
                  </div>
                  <span *ngIf="d.isAvailableForBooking"
                        [title]="'HOME.AVAILABLE_TODAY' | translate"
                        class="absolute -bottom-1 -end-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-white dark:border-surface-900"></span>
                </div>
                <div class="flex-1 min-w-0">
                  <h3 class="font-bold text-surface-900 dark:text-white truncate group-hover:text-[#0A4D68] dark:group-hover:text-emerald-300 transition-colors">
                    {{ d.fullName }}
                  </h3>
                  <p class="text-xs text-surface-500 dark:text-surface-400 truncate mt-0.5">
                    {{ d.specialtyName }}
                  </p>
                  <div class="flex items-center gap-2 mt-2">
                    <span class="inline-flex items-center gap-0.5 text-xs font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/30 px-2 py-0.5 rounded-full">
                      <mat-icon class="!text-[13px] !w-[13px] !h-[13px]">star</mat-icon>
                      {{ d.rating || '5.0' }}
                    </span>
                    <span class="text-[11px] text-surface-500 dark:text-surface-400">
                      {{ d.yearsOfExperience }} {{ 'DOCTORS.YEARS_EXPERIENCE' | translate }}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div class="mt-4 pt-3.5 border-t border-surface-100 dark:border-surface-700/60 flex items-center justify-between gap-2">
              <div *ngIf="d.defaultConsultationFee; else noFee" class="text-sm font-extrabold text-surface-900 dark:text-white">
                {{ d.defaultConsultationFee }}
                <span class="text-xs font-normal text-surface-500 dark:text-surface-400">{{ 'COMMON.CURRENCY' | translate }}</span>
              </div>
              <ng-template #noFee>
                <span class="badge badge-success">{{ 'HOME.AVAILABLE_TODAY' | translate }}</span>
              </ng-template>

              <span class="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0D9488]/10 text-[#0B667A] dark:text-emerald-300 group-hover:bg-[#0D9488] group-hover:text-white text-xs font-bold transition-colors">
                <span>{{ 'HOME.BOOK_NOW' | translate }}</span>
              </span>
            </div>
          </a>
        </div>
      </section>

      <!-- 4. Featured Partner Clinics -->
      <section *ngIf="featuredClinics().length > 0" class="bg-white dark:bg-surface-900 rounded-2xl border border-surface-200/70 dark:border-surface-800 shadow-soft p-6 sm:p-8">
        <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <h2 class="text-xl sm:text-2xl font-extrabold text-surface-900 dark:text-white">
              {{ 'HOME.FEATURED_CLINICS' | translate }}
            </h2>
            <p class="text-xs sm:text-sm text-surface-500 dark:text-surface-400 mt-0.5">
              {{ 'HOME.CLINICS_SUBTITLE' | translate }}
            </p>
          </div>
          <a routerLink="/clinics" class="inline-flex items-center gap-1 text-sm font-bold text-[#0D9488] hover:text-[#0A4D68] transition-colors self-start sm:self-auto">
            <span>{{ 'HOME.VIEW_ALL_CLINICS' | translate }}</span>
            <mat-icon class="!text-lg !w-[18px] !h-[18px] rtl:rotate-180">arrow_forward</mat-icon>
          </a>
        </div>

        <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <a *ngFor="let c of featuredClinics()" routerLink="/clinics"
             class="rounded-2xl border border-surface-100 dark:border-surface-800 bg-surface-50/40 dark:bg-surface-800/40 hover:bg-white dark:hover:bg-surface-800 hover:border-[#0D9488]/40 hover:shadow-soft-md p-5 flex flex-col justify-between group transition-all">
            <div>
              <div class="flex items-center justify-between gap-2 mb-3.5">
                <div class="w-11 h-11 rounded-xl bg-[#eef9fa] dark:bg-[#0B1F2E]/40 text-[#0D9488] flex items-center justify-center">
                  <mat-icon>local_hospital</mat-icon>
                </div>
                <span class="badge badge-info">{{ c.doctorsCount }} {{ 'NAV.DOCTORS' | translate }}</span>
              </div>
              <h3 class="font-bold text-surface-900 dark:text-white group-hover:text-[#0A4D68] dark:group-hover:text-emerald-300 transition-colors line-clamp-1">
                {{ localizedName(c) }}
              </h3>
              <p *ngIf="c.city || c.address" class="flex items-start gap-1 text-xs text-surface-500 dark:text-surface-400 mt-2 line-clamp-2">
                <mat-icon class="!text-sm !w-3.5 !h-3.5 mt-0.5 shrink-0 text-[#0D9488]">location_on</mat-icon>
                <span>{{ c.city || c.address }}</span>
              </p>
            </div>
            <div *ngIf="c.phoneNumber" class="mt-3.5 pt-3 border-t border-surface-100 dark:border-surface-700/60 flex items-center gap-1.5 text-xs text-surface-500 dark:text-surface-400">
              <mat-icon class="!text-sm !w-3.5 !h-3.5 text-surface-400">phone</mat-icon>
              <span dir="ltr">{{ c.phoneNumber }}</span>
            </div>
          </a>
        </div>
      </section>

      <!-- 5. How It Works (3 Simple Steps) -->
      <section class="bg-white dark:bg-surface-900 rounded-2xl border border-surface-200/70 dark:border-surface-800 shadow-soft p-6 sm:p-8">
        <div class="text-center max-w-xl mx-auto mb-8">
          <h2 class="text-xl sm:text-2xl font-extrabold text-surface-900 dark:text-white">{{ 'HOME.HOW_IT_WORKS' | translate }}</h2>
          <p class="text-xs sm:text-sm text-surface-500 dark:text-surface-400 mt-1">{{ 'HOME.HOW_IT_WORKS_SUBTITLE' | translate }}</p>
        </div>

        <div class="grid md:grid-cols-3 gap-6">
          <div class="text-center p-4">
            <div class="w-14 h-14 rounded-2xl bg-[#0A4D68] text-white mx-auto flex items-center justify-center mb-4 shadow-md shadow-[#0A4D68]/20">
              <mat-icon class="!text-2xl">search</mat-icon>
            </div>
            <h3 class="font-bold text-surface-900 dark:text-white mb-1.5">{{ 'HOME.STEP_1_TITLE' | translate }}</h3>
            <p class="text-sm text-surface-500 dark:text-surface-400 leading-relaxed">{{ 'HOME.STEP_1_DESC' | translate }}</p>
          </div>
          <div class="text-center p-4">
            <div class="w-14 h-14 rounded-2xl bg-[#0D9488] text-white mx-auto flex items-center justify-center mb-4 shadow-md shadow-[#0D9488]/20">
              <mat-icon class="!text-2xl">event_available</mat-icon>
            </div>
            <h3 class="font-bold text-surface-900 dark:text-white mb-1.5">{{ 'HOME.STEP_2_TITLE' | translate }}</h3>
            <p class="text-sm text-surface-500 dark:text-surface-400 leading-relaxed">{{ 'HOME.STEP_2_DESC' | translate }}</p>
          </div>
          <div class="text-center p-4">
            <div class="w-14 h-14 rounded-2xl bg-[#0284C7] text-white mx-auto flex items-center justify-center mb-4 shadow-md shadow-sky-600/20">
              <mat-icon class="!text-2xl">medical_services</mat-icon>
            </div>
            <h3 class="font-bold text-surface-900 dark:text-white mb-1.5">{{ 'HOME.STEP_3_TITLE' | translate }}</h3>
            <p class="text-sm text-surface-500 dark:text-surface-400 leading-relaxed">{{ 'HOME.STEP_3_DESC' | translate }}</p>
          </div>
        </div>
      </section>

      <!-- 6. Bottom CTA Banner -->
      <section class="relative overflow-hidden rounded-3xl px-6 py-12 sm:p-14 text-center shadow-soft-xl bg-[#0A4D68]">
        <div class="absolute inset-0 bg-cover bg-center" style="background-image: url('assets/images/cta-banner.jpg');"></div>
        <div class="absolute inset-0 bg-gradient-to-r from-[#0A4D68]/90 via-[#0B667A]/80 to-[#0D9488]/85"></div>
        <div class="relative z-10 max-w-2xl mx-auto space-y-4">
          <h2 class="text-2xl sm:text-3xl font-extrabold text-white">{{ 'HOME.CTA_TITLE' | translate }}</h2>
          <p class="text-sm sm:text-base text-teal-50/90">{{ 'HOME.CTA_SUBTITLE' | translate }}</p>
          <div class="flex flex-col sm:flex-row flex-wrap gap-3 justify-center pt-2">
            <a routerLink="/doctors" class="inline-flex items-center justify-center gap-2 px-7 py-3 rounded-xl bg-white text-[#0A4D68] font-extrabold text-sm sm:text-base shadow-md hover:bg-[#eef9fa] transition-all">
              <mat-icon class="!text-xl">search</mat-icon>
              <span>{{ 'HOME.FIND_DOCTOR' | translate }}</span>
            </a>
            <a routerLink="/auth/register" class="inline-flex items-center justify-center gap-2 px-7 py-3 rounded-xl border border-white/40 bg-white/10 text-white font-bold text-sm sm:text-base hover:bg-white/20 transition-all">
              <span>{{ 'HOME.JOIN_AS_PROVIDER' | translate }}</span>
              <mat-icon class="!text-lg !w-[18px] !h-[18px] rtl:rotate-180">arrow_forward</mat-icon>
            </a>
          </div>
        </div>
      </section>

    </div>
  `
})
export class HomeComponent implements OnInit, OnDestroy {
  private data = inject(DataService);
  private router = inject(Router);
  private lang = inject(LanguageService);
  loc = inject(LocationService);

  readonly heroSlides = [
    { image: 'assets/images/hero-clinic.jpg', position: 'object-center' },
    { image: 'assets/images/service-partners.jpg', position: 'object-top' },
    { image: 'assets/images/service-booking.jpg', position: 'object-center' },
    { image: 'assets/images/cta-banner.jpg', position: 'object-center' },
  ];

  currentSlide = signal(0);
  private slideTimer: ReturnType<typeof setInterval> | null = null;

  activeTab = signal<'doctor' | 'clinic'>('doctor');
  loadingSpecialties = signal(true);
  loadingDoctors = signal(true);

  specialties = signal<SpecialtyDto[]>([]);
  topDoctors = signal<DoctorDto[]>([]);
  featuredClinics = signal<ClinicDto[]>([]);
  stats = signal({ doctors: 0, clinics: 0 });

  searchQuery = '';
  clinicQuery = '';
  selectedSpecialtyId: number | null = null;
  selectedGovernorate: string | null = null;
  selectedArea: string | null = null;

  private readonly specialtyColors = [
    'bg-[#eef9fa] text-[#0D9488] dark:bg-[#0B1F2E]/40 dark:text-emerald-300',
    'bg-sky-50 text-[#0A4D68] dark:bg-sky-900/40 dark:text-emerald-300',
    'bg-indigo-50 text-indigo-600 dark:bg-indigo-900/40 dark:text-indigo-300',
    'bg-amber-50 text-amber-600 dark:bg-amber-900/40 dark:text-amber-300',
    'bg-rose-50 text-rose-600 dark:bg-rose-900/40 dark:text-rose-300',
    'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-300',
  ];

  ngOnInit() {
    this.startAutoSlide();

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

  ngOnDestroy() {
    if (this.slideTimer) clearInterval(this.slideTimer);
  }

  private startAutoSlide() {
    if (this.slideTimer) clearInterval(this.slideTimer);
    this.slideTimer = setInterval(() => {
      this.currentSlide.update(i => (i + 1) % this.heroSlides.length);
    }, 5000);
  }

  nextSlide() {
    this.currentSlide.update(i => (i + 1) % this.heroSlides.length);
    this.startAutoSlide();
  }

  prevSlide() {
    this.currentSlide.update(i => (i - 1 + this.heroSlides.length) % this.heroSlides.length);
    this.startAutoSlide();
  }

  goToSlide(index: number) {
    this.currentSlide.set(index);
    this.startAutoSlide();
  }

  onGovernorateChange() {
    this.selectedArea = null;
  }

  availableAreas() {
    return this.loc.areasForGovernorate(this.selectedGovernorate);
  }

  onDoctorSearch() {
    const queryParams: Record<string, string | number> = {};
    if (this.searchQuery.trim()) queryParams['search'] = this.searchQuery.trim();
    if (this.selectedSpecialtyId) queryParams['specialtyId'] = this.selectedSpecialtyId;
    if (this.selectedGovernorate) queryParams['governorate'] = this.selectedGovernorate;
    if (this.selectedArea) queryParams['area'] = this.selectedArea;
    this.router.navigate(['/doctors'], { queryParams });
  }

  onClinicSearch() {
    const queryParams: Record<string, string> = {};
    if (this.clinicQuery.trim()) queryParams['search'] = this.clinicQuery.trim();
    if (this.selectedGovernorate) queryParams['governorate'] = this.selectedGovernorate;
    if (this.selectedArea) queryParams['area'] = this.selectedArea;
    this.router.navigate(['/clinics'], { queryParams });
  }

  async searchNearMe() {
    await this.loc.detectMyLocation();
    const target = this.activeTab() === 'clinic' ? '/clinics' : '/doctors';
    this.router.navigate([target], { queryParams: { nearMe: '1' } });
  }

  govName(g: { ar: string; en: string }): string {
    return this.lang.currentLang() === 'ar' ? g.ar : g.en;
  }

  scrollToContent() {
    document.getElementById('home-services')?.scrollIntoView({ behavior: 'smooth' });
  }

  localizedName(item: { name: string; nameAr?: string | null }): string {
    return this.lang.currentLang() === 'ar' ? (item.nameAr || item.name) : item.name;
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
