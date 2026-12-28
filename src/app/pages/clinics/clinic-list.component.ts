import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { TranslateModule } from '@ngx-translate/core';
import { DataService } from '../../core/services/data.service';
import { LanguageService } from '../../core/services/language.service';
import { LocationService } from '../../core/services/location.service';
import { ClinicDto, ClinicSpecialtyItemDto, SpecialtyDto } from '../../core/models';

@Component({
  selector: 'app-clinic-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, MatIconModule, MatButtonModule, MatFormFieldModule, MatInputModule, TranslateModule],
  template: `
    <section class="max-w-7xl mx-auto px-4 lg:px-8 py-10">

      <!-- Page Header -->
      <div class="page-header">
        <div>
          <h1 class="page-title">{{ 'NAV.CLINICS' | translate }}</h1>
          <p class="page-subtitle dark:text-slate-400">{{ 'COMMON.SEARCH' | translate }} {{ 'NAV.CLINICS' | translate }}...</p>
        </div>
      </div>

      <!-- Search Bar + Specialty + Governorate + Near Me GPS + Facility Type Pills -->
      <div class="card p-4 mb-6 space-y-3.5">
        <div class="grid grid-cols-1 md:grid-cols-12 gap-2.5">
          <div class="md:col-span-3 relative">
            <mat-icon class="absolute start-3 top-1/2 -translate-y-1/2 text-[#0D9488] pointer-events-none">search</mat-icon>
            <input [(ngModel)]="search" (input)="reload()" type="search"
                   class="input ps-10 w-full"
                   placeholder="{{ 'HOME.FIELD_CLINIC_PH' | translate }}">
          </div>
          <div class="md:col-span-3 relative">
            <mat-icon class="absolute start-3 top-1/2 -translate-y-1/2 text-[#0D9488] pointer-events-none !text-xl">medical_services</mat-icon>
            <select [ngModel]="selectedSpecialtyId()" (ngModelChange)="selectedSpecialtyId.set($event)"
                    class="input ps-10 w-full cursor-pointer">
              <option [ngValue]="null">{{ 'DOCTORS.ALL_SPECIALTIES' | translate }}</option>
              <option *ngFor="let s of specialties()" [ngValue]="s.id">{{ localizedName(s) }}</option>
            </select>
          </div>
          <div class="md:col-span-2 relative">
            <mat-icon class="absolute start-3 top-1/2 -translate-y-1/2 text-[#0D9488] pointer-events-none !text-xl">location_on</mat-icon>
            <select [ngModel]="selectedGovernorate()" (ngModelChange)="onGovernorateChange($event)"
                    class="input ps-10 w-full cursor-pointer">
              <option [ngValue]="null">{{ 'LOCATION.ALL_GOVERNORATES' | translate }}</option>
              <option *ngFor="let g of loc.governorates" [ngValue]="g.key">{{ govName(g) }}</option>
            </select>
          </div>
          <div class="md:col-span-2 relative">
            <mat-icon class="absolute start-3 top-1/2 -translate-y-1/2 text-[#0D9488] pointer-events-none !text-xl">place</mat-icon>
            <select [ngModel]="selectedArea()" (ngModelChange)="selectedArea.set($event)"
                    [disabled]="!selectedGovernorate()"
                    class="input ps-10 w-full cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed">
              <option [ngValue]="null">{{ 'LOCATION.ALL_AREAS' | translate }}</option>
              <option *ngFor="let a of availableAreas()" [ngValue]="a.key">{{ govName(a) }}</option>
            </select>
          </div>
          <div class="md:col-span-2">
            <button type="button" (click)="toggleNearMe()"
                    [disabled]="loc.locating()"
                    class="w-full h-full min-h-[42px] px-3 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 transition-all"
                    [ngClass]="sortNearest() && loc.coords()
                      ? 'bg-[#0D9488] border-[#0D9488] text-white shadow-sm'
                      : 'bg-surface-50 dark:bg-surface-800 border-surface-200 dark:border-surface-700 text-[#0A4D68] dark:text-emerald-300 hover:border-[#0D9488]'">
              <mat-icon class="!text-lg !w-[18px] !h-[18px]">my_location</mat-icon>
              <span class="truncate">{{ (loc.locating() ? 'LOCATION.LOCATING' : (sortNearest() && loc.coords() ? 'LOCATION.LOCATION_ACTIVE' : 'LOCATION.NEAR_ME')) | translate }}</span>
            </button>
          </div>
        </div>

        <div *ngIf="loc.locationError()" class="rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 px-3.5 py-2 text-xs flex items-center gap-2">
          <mat-icon class="!text-base !w-4 !h-4">location_off</mat-icon>
          <span>{{ loc.locationError()! | translate }}</span>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <button *ngFor="let ft of facilityFilters"
                  type="button"
                  (click)="selectedFacilityType.set(ft.id)"
                  class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all"
                  [ngClass]="selectedFacilityType() === ft.id
                    ? 'bg-[#0D9488] border-[#0D9488] text-white shadow-sm'
                    : 'bg-surface-50 dark:bg-surface-800 border-surface-200 dark:border-surface-700 text-surface-600 dark:text-surface-300 hover:border-[#0D9488]/50'">
            <mat-icon class="!text-sm !w-3.5 !h-3.5">{{ ft.icon }}</mat-icon>
            <span>{{ ft.labelKey | translate }}</span>
          </button>
        </div>
      </div>

      <!-- Loading Skeletons -->
      <div *ngIf="loading()" class="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        <div *ngFor="let i of [1,2,3,4,5,6]" class="card p-5">
          <div class="flex items-center gap-3 mb-4">
            <div class="skeleton h-12 w-12 rounded-xl"></div>
            <div class="flex-1 space-y-2">
              <div class="skeleton h-4 w-3/4"></div>
              <div class="skeleton h-3 w-1/2"></div>
            </div>
          </div>
          <div class="skeleton h-3 w-full mb-2"></div>
          <div class="skeleton h-3 w-2/3 mb-4"></div>
          <div class="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-700/50">
            <div class="skeleton h-4 w-24"></div>
            <div class="skeleton h-6 w-16 rounded-full"></div>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div *ngIf="!loading() && filteredClinics().length === 0" class="empty-state card py-16">
        <mat-icon class="text-5xl text-slate-300 dark:text-slate-600 mb-3">local_hospital</mat-icon>
        <p class="text-slate-500 dark:text-slate-400 text-lg font-medium">{{ 'COMMON.NO_DATA' | translate }}</p>
      </div>

      <!-- Clinic Cards Grid -->
      <div *ngIf="!loading() && filteredClinics().length > 0" class="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        <div *ngFor="let c of filteredClinics()" class="card card-hover p-5 group flex flex-col">

          <!-- Top: Icon + Name -->
          <div class="flex items-center gap-3">
            <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-[#0A4D68] to-[#0D9488] text-white flex items-center justify-center shadow-md flex-shrink-0">
              <mat-icon>local_hospital</mat-icon>
            </div>
            <div class="flex-1 min-w-0">
              <h3 class="font-semibold text-slate-900 dark:text-white truncate">{{ localizedName(c) }}</h3>
              <div *ngIf="c.nameAr && lang.currentLang() !== 'ar'" class="text-xs text-slate-400 dark:text-slate-500 truncate" dir="rtl">{{ c.nameAr }}</div>
              <div *ngIf="c.nameAr && lang.currentLang() === 'ar' && c.name !== c.nameAr" class="text-xs text-slate-400 dark:text-slate-500 truncate" dir="ltr">{{ c.name }}</div>
            </div>
          </div>

          <!-- Multiple Specialties Badges -->
          <div *ngIf="facilitySpecialties(c).length > 0" class="flex flex-wrap gap-1.5 mt-3">
            <span *ngFor="let sp of facilitySpecialties(c).slice(0, 4)" class="badge badge-info !text-[11px]">
              {{ localizedName(sp) }}
            </span>
            <span *ngIf="facilitySpecialties(c).length > 4"
                  class="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#eef9fa] text-[#0A4D68] border border-[#0D9488]/25 dark:bg-rose-950/50 dark:text-rose-300">
              +{{ facilitySpecialties(c).length - 4 }}
            </span>
          </div>

          <!-- Address -->
          <p class="text-sm text-slate-600 dark:text-slate-300 mt-3 line-clamp-2 leading-relaxed">{{ c.address }}</p>

          <!-- Meta: City + Phone -->
          <div class="flex items-center gap-3 mt-3 text-xs text-slate-500 dark:text-slate-400">
            <span *ngIf="c.city" class="flex items-center gap-1">
              <mat-icon class="text-[14px] leading-none text-primary-500">location_on</mat-icon>
              {{ c.city }}
            </span>
            <span *ngIf="c.phoneNumber" class="flex items-center gap-1">
              <mat-icon class="text-[14px] leading-none text-primary-500">phone</mat-icon>
              {{ c.phoneNumber }}
            </span>
          </div>

          <div class="flex-1"></div>

          <!-- Divider -->
          <div class="divider my-4"></div>

          <!-- Bottom: Doctors Count + Distance + Maps Link -->
          <div class="flex items-center justify-between gap-2 flex-wrap">
            <div class="flex items-center gap-1.5 text-sm text-slate-700 dark:text-slate-300">
              <mat-icon class="text-primary-500 text-base">medical_information</mat-icon>
              <span class="font-semibold">{{ c.doctorsCount }}</span>
              <span class="text-xs text-slate-500 dark:text-slate-400">{{ 'NAV.DOCTORS' | translate }}</span>
              <span *ngIf="distanceTo(c) !== null" class="badge badge-info !text-[10px] ms-1">
                {{ distanceTo(c) | number:'1.1-1' }} {{ 'LOCATION.KM_AWAY' | translate }}
              </span>
            </div>
            <div class="flex items-center gap-3">
              <a [routerLink]="['/doctors']" [queryParams]="{ search: localizedName(c) }"
                 class="inline-flex items-center gap-1 text-xs font-bold text-[#0B1F2E] dark:text-white hover:text-[#0D9488] transition-colors">
                <span>{{ 'ADMIN.CLINICS.VIEW_DOCTORS' | translate }}</span>
                <mat-icon class="!text-sm !w-3.5 !h-3.5 rtl-flip">arrow_forward</mat-icon>
              </a>
              <a [href]="loc.mapsUrl(c)" target="_blank" rel="noopener"
                 class="inline-flex items-center gap-1 text-xs font-bold text-[#0D9488] hover:text-[#0A4D68] transition-colors">
                <mat-icon class="!text-sm !w-3.5 !h-3.5">map</mat-icon>
                <span>{{ 'LOCATION.OPEN_MAPS' | translate }}</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  `
})
export class ClinicListComponent implements OnInit {
  private data = inject(DataService);
  private route = inject(ActivatedRoute);
  lang = inject(LanguageService);
  loc = inject(LocationService);
  loading = signal(true);
  clinics = signal<ClinicDto[]>([]);
  specialties = signal<SpecialtyDto[]>([]);
  selectedSpecialtyId = signal<number | null>(null);
  selectedFacilityType = signal<'all' | 'clinic' | 'center' | 'hospital' | 'lab'>('all');
  selectedGovernorate = signal<string | null>(null);
  selectedArea = signal<string | null>(null);
  sortNearest = signal(false);
  search = '';

  availableAreas = computed(() => this.loc.areasForGovernorate(this.selectedGovernorate()));

  readonly facilityFilters: { id: 'all' | 'clinic' | 'center' | 'hospital' | 'lab'; icon: string; labelKey: string }[] = [
    { id: 'all',      icon: 'apps',             labelKey: 'COMMON.ALL' },
    { id: 'clinic',   icon: 'local_hospital',   labelKey: 'DOCTORS.FACILITY_CLINIC' },
    { id: 'center',   icon: 'medical_services', labelKey: 'DOCTORS.FACILITY_CENTER' },
    { id: 'hospital', icon: 'domain',           labelKey: 'DOCTORS.FACILITY_HOSPITAL' },
    { id: 'lab',      icon: 'biotech',          labelKey: 'DOCTORS.FACILITY_LAB' },
  ];

  filteredClinics = computed(() => {
    let list = [...this.clinics()];
    const f = this.selectedFacilityType();
    if (f !== 'all') {
      list = list.filter(c => this.detectFacilityType(c) === f);
    }
    const specId = this.selectedSpecialtyId();
    if (specId) {
      list = list.filter(c => {
        const ids = c.specialtyIds && c.specialtyIds.length > 0
          ? c.specialtyIds
          : (c.specialties && c.specialties.length > 0 ? c.specialties.map(s => s.id) : (c.specialtyId ? [c.specialtyId] : []));
        return ids.includes(specId);
      });
    }
    const gov = this.selectedGovernorate();
    if (gov) {
      list = list.filter(c => this.loc.matchesGovernorate(c, gov));
    }
    const area = this.selectedArea();
    if (area) {
      list = list.filter(c => this.loc.matchesArea(c, gov, area));
    }
    if (this.sortNearest() && this.loc.coords()) {
      list.sort((a, b) => (this.distanceTo(a) ?? 99999) - (this.distanceTo(b) ?? 99999));
    }
    return list;
  });

  async toggleNearMe() {
    if (this.sortNearest() && this.loc.coords()) {
      this.sortNearest.set(false);
      return;
    }
    const c = await this.loc.detectMyLocation();
    if (c) this.sortNearest.set(true);
  }

  distanceTo(c: ClinicDto): number | null {
    const user = this.loc.coords();
    if (!user) return null;
    const coords = this.loc.resolveFacilityCoords(c);
    if (!coords) return null;
    return this.loc.distanceKm(user.lat, user.lng, coords.lat, coords.lng);
  }

  onGovernorateChange(gov: string | null) {
    this.selectedGovernorate.set(gov);
    this.selectedArea.set(null);
  }

  govName(g: { ar: string; en: string }): string {
    return this.lang.currentLang() === 'ar' ? g.ar : g.en;
  }

  private detectFacilityType(c: ClinicDto): 'clinic' | 'center' | 'hospital' | 'lab' {
    const text = `${c.name || ''} ${c.nameAr || ''} ${c.description || ''}`.toLowerCase();
    if (text.includes('lab') || text.includes('radiology') || text.includes('معمل') || text.includes('أشعة') || text.includes('اشعة') || text.includes('تحاليل')) return 'lab';
    if (text.includes('hospital') || text.includes('مستشفى') || text.includes('مستشفي')) return 'hospital';
    if (text.includes('center') || text.includes('centre') || text.includes('مركز')) return 'center';
    return 'clinic';
  }

  localizedName(item: { name: string; nameAr?: string | null }): string {
    return this.lang.currentLang() === 'ar' ? (item.nameAr || item.name) : item.name;
  }

  facilitySpecialties(c: ClinicDto): ClinicSpecialtyItemDto[] {
    if (c.specialties && c.specialties.length > 0) return c.specialties;
    if (c.specialtyId && (c.specialtyName || c.specialtyNameAr)) {
      return [{ id: c.specialtyId, name: c.specialtyName || '', nameAr: c.specialtyNameAr }];
    }
    return [];
  }

  ngOnInit() {
    this.data.listSpecialties(1, 200, undefined, true).subscribe({
      next: r => this.specialties.set(r.items || [])
    });
    this.route.queryParamMap.subscribe(p => {
      this.search = p.get('search') ?? '';
      this.selectedGovernorate.set(p.get('governorate') || null);
      this.selectedArea.set(p.get('area') || null);
      if (p.get('nearMe') === '1') {
        this.toggleNearMe();
      }
      this.reload();
    });
  }

  reload() {
    this.loading.set(true);
    this.data.listClinics(1, 24, this.search || undefined).subscribe({
      next: r => { this.clinics.set(r.items || []); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }
}
