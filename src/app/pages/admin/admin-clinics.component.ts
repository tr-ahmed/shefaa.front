import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { DataService } from '../../core/services/data.service';
import { AuthService } from '../../core/services/auth.service';
import { LocationService } from '../../core/services/location.service';
import { ClinicDto, ClinicSpecialtyItemDto, SpecialtyDto } from '../../core/models';
import { ConfirmDialogService } from '../../shared/components/confirm-dialog.component';
import { normalizeArabicDigits, smartEmailValidator, smartPhoneValidator, smartUrlValidator } from '../../core/validators/smart-validators';

@Component({
  selector: 'app-admin-clinics',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterLink, MatIconModule, MatButtonModule, TranslateModule, MatSnackBarModule],
  template: `
    <div class="page-header">
      <div>
        <h1 class="page-title">{{ 'NAV.CLINICS' | translate }}</h1>
        <p class="page-subtitle">{{ 'COMMON.MANAGE' | translate }} {{ 'NAV.CLINICS' | translate }}</p>
      </div>
      <button (click)="openCreate()" class="btn-primary">
        <mat-icon>add</mat-icon> {{ 'COMMON.CREATE' | translate }}
      </button>
    </div>

    <!-- Quick Search Bar -->
    <div class="card p-3.5 mb-5 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center" *ngIf="!loading() && items().length > 0">
      <div class="relative flex-1">
        <mat-icon class="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-surface-400 !text-[19px]">search</mat-icon>
        <input type="search"
               [ngModel]="listSearch()"
               (ngModelChange)="listSearch.set($event)"
               class="input ps-10"
               [placeholder]="isAr() ? 'ابحث باسم المنشأة، التخصص، أو المدينة...' : 'Search by facility name, specialty, or city...'">
      </div>
      <div class="text-xs font-semibold text-surface-500 dark:text-surface-400 px-2 shrink-0">
        {{ filteredItems().length }} / {{ items().length }} {{ 'NAV.CLINICS' | translate }}
      </div>
    </div>

    <!-- Loading -->
    <div *ngIf="loading()" class="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
      <div class="card p-5" *ngFor="let i of [1,2,3]">
        <div class="skeleton h-10 w-10 rounded-xl mb-3"></div>
        <div class="skeleton h-5 w-3/4 rounded mb-2"></div>
        <div class="skeleton h-4 w-1/2 rounded mb-4"></div>
        <div class="skeleton h-3 w-full rounded mb-2"></div>
        <div class="skeleton h-3 w-2/3 rounded"></div>
      </div>
    </div>

    <!-- Empty -->
    <div *ngIf="!loading() && filteredItems().length === 0" class="empty-state card p-12">
      <div class="w-16 h-16 rounded-2xl bg-[#eef9fa] text-[#0D9488] dark:bg-teal-900/40 dark:text-teal-400 flex items-center justify-center mb-4">
        <mat-icon class="text-3xl">local_hospital</mat-icon>
      </div>
      <p class="text-lg font-medium text-slate-900 dark:text-white mb-1">{{ 'COMMON.NO_DATA' | translate }}</p>
      <p class="text-sm text-slate-500 dark:text-slate-400">{{ 'COMMON.CREATE_FIRST' | translate }} {{ 'NAV.CLINICS' | translate }}</p>
    </div>

    <!-- Medical Facility Cards Grid -->
    <div *ngIf="!loading() && filteredItems().length > 0" class="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
      <div *ngFor="let c of filteredItems()" class="card card-hover group p-0 overflow-hidden flex flex-col">
        <div class="card-accent-top"></div>
        <div class="p-5 flex-1 flex flex-col">
          <div class="flex items-start justify-between mb-3">
            <div class="flex items-center gap-3 min-w-0">
              <div class="w-11 h-11 rounded-xl bg-[#eef9fa] text-[#0A4D68] dark:bg-teal-950/60 dark:text-teal-300 border border-[#0D9488]/20 flex items-center justify-center shadow-sm shrink-0">
                <mat-icon>local_hospital</mat-icon>
              </div>
              <div class="min-w-0">
                <div class="font-bold text-[#0B1F2E] dark:text-white leading-tight truncate">{{ isAr() ? (c.nameAr || c.name) : c.name }}</div>
                <div *ngIf="c.nameAr && c.name !== c.nameAr" class="text-xs text-slate-400 dark:text-slate-500 mt-0.5 truncate">{{ isAr() ? c.name : c.nameAr }}</div>
              </div>
            </div>
            <span class="badge shrink-0" [class.badge-success]="c.isActive" [class.badge-muted]="!c.isActive">
              {{ c.isActive ? ('COMMON.ACTIVE' | translate) : ('COMMON.INACTIVE' | translate) }}
            </span>
          </div>

          <!-- Multiple Specialties Badges -->
          <div *ngIf="facilitySpecialties(c).length > 0" class="flex flex-wrap gap-1.5 mb-3">
            <span *ngFor="let sp of facilitySpecialties(c).slice(0, 4)" class="badge badge-info !text-[11px]">
              {{ isAr() ? (sp.nameAr || sp.name) : (sp.name || sp.nameAr) }}
            </span>
            <span *ngIf="facilitySpecialties(c).length > 4"
                  class="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#eef9fa] text-[#0A4D68] border border-[#0D9488]/25 dark:bg-teal-950/50 dark:text-teal-300">
              +{{ facilitySpecialties(c).length - 4 }}
            </span>
          </div>

          <p *ngIf="facilityLocation(c)" class="text-xs sm:text-sm text-slate-500 dark:text-slate-400 line-clamp-2 mb-3 leading-relaxed flex items-start gap-1.5">
            <mat-icon class="!text-[16px] !w-4 !h-4 text-[#0D9488] shrink-0 mt-0.5">location_on</mat-icon>
            <span>{{ facilityLocation(c) }}</span>
          </p>

          <div *ngIf="c.phoneNumber" class="text-xs text-slate-500 dark:text-slate-400 mb-3 flex items-center gap-1.5">
            <mat-icon class="!text-[15px] !w-4 !h-4 text-[#0D9488] shrink-0">phone</mat-icon>
            <span dir="ltr">{{ c.phoneNumber }}</span>
          </div>

          <div class="flex-1"></div>
          <div class="divider mb-3"></div>

          <div class="flex items-center justify-between pt-0.5">
            <div class="flex items-center gap-3 text-xs font-semibold text-slate-600 dark:text-slate-300">
              <span class="inline-flex items-center gap-1.5">
                <mat-icon class="!text-[17px] text-[#0D9488]">medical_information</mat-icon>
                <span>{{ c.doctorsCount }} {{ 'NAV.DOCTORS' | translate }}</span>
              </span>
              <span *ngIf="c.latitude && c.longitude" class="inline-flex items-center gap-0.5 text-[11px] text-emerald-600 dark:text-emerald-400" [title]="'GPS'">
                <mat-icon class="!text-[14px] !w-3.5 !h-3.5">my_location</mat-icon>
                <span>GPS</span>
              </span>
            </div>
            <div class="flex items-center gap-1">
              <a [routerLink]="['/queue-display', c.id]" target="_blank"
                 class="btn-ghost btn-sm text-[#0D9488] hover:bg-[#eef9fa] dark:hover:bg-teal-950/40"
                 [title]="isAr() ? 'شاشة النداء الآلي للمنشأة (TV)' : 'Facility Automated Calling Screen'">
                <mat-icon>tv</mat-icon>
              </a>
              <button (click)="openEdit(c)" class="btn-ghost btn-sm" [title]="'COMMON.EDIT' | translate">
                <mat-icon>edit</mat-icon>
              </button>
              <button (click)="remove(c)" class="btn-ghost btn-sm text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30" [title]="'COMMON.DELETE' | translate">
                <mat-icon>delete</mat-icon>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Smart Create/Edit Modal -->
    <div *ngIf="editing" class="modal-backdrop" (click)="$event.target === $event.currentTarget && (editing = false)">
      <div class="modal-sheet">
        <div class="sm:hidden flex justify-center pt-2.5 pb-1 shrink-0">
          <div class="w-10 h-1 rounded-full bg-surface-300 dark:bg-surface-600"></div>
        </div>
        <div class="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-surface-100 dark:border-surface-700/80 shrink-0">
          <div>
            <h2 class="text-lg sm:text-xl font-extrabold text-[#0B1F2E] dark:text-white">
              {{ editingItem?.id ? ('COMMON.EDIT' | translate) : ('COMMON.CREATE' | translate) }} {{ 'NAV.CLINICS' | translate }}
            </h2>
            <p class="text-xs text-surface-400 mt-0.5">
              {{ isAr() ? 'أدخل بيانات المنشأة الطبية والتخصصات والموقع الجغرافي بدقة' : 'Enter medical facility details, specialties & location' }}
            </p>
          </div>
          <button type="button" (click)="editing = false" class="btn-ghost btn-sm rounded-full">
            <mat-icon>close</mat-icon>
          </button>
        </div>

        <form [formGroup]="form" (ngSubmit)="save()" novalidate class="p-5 sm:p-6 overflow-y-auto flex-1 space-y-5">

          <!-- Section 1: Identity & Specialties -->
          <div class="form-section">
            <div class="form-section-header">
              <div class="form-section-icon"><mat-icon class="!text-[18px]">local_hospital</mat-icon></div>
              <h3 class="form-section-title">{{ isAr() ? 'بيانات المنشأة والتخصصات' : 'Facility Identity & Specialties' }}</h3>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div [class.order-2]="isAr()" [class.order-1]="!isAr()">
                <label class="label">{{ 'COMMON.NAME' | translate }} (EN) <span *ngIf="!isAr()" class="text-red-500">*</span></label>
                <input formControlName="name" class="input" placeholder="e.g. Al-Shifa Medical Center" [class.input-error]="fieldError('name')">
                <small class="field-error" *ngIf="fieldError('name')">
                  <mat-icon class="!text-[14px] !w-3.5 !h-3.5">error_outline</mat-icon>{{ fieldError('name') }}
                </small>
              </div>
              <div [class.order-1]="isAr()" [class.order-2]="!isAr()">
                <label class="label">{{ 'ADMIN.CLINICS.NAME_AR' | translate }} <span *ngIf="isAr()" class="text-red-500">*</span></label>
                <input formControlName="nameAr" class="input" dir="rtl" placeholder="مثال: مركز الشفاء الطبي التخصصي" [class.input-error]="fieldError('nameAr')">
                <small class="field-error" *ngIf="fieldError('nameAr')">
                  <mat-icon class="!text-[14px] !w-3.5 !h-3.5">error_outline</mat-icon>{{ fieldError('nameAr') }}
                </small>
              </div>
            </div>

            <!-- Multi-Specialty Picker -->
            <div>
              <div class="flex items-center justify-between gap-2 mb-1.5">
                <label class="label !mb-0">{{ 'ADMIN.CLINICS.SPECIALTY' | translate }}</label>
                <div *ngIf="selectedSpecialtyIds().length > 0" class="flex items-center gap-2">
                  <span class="text-[11px] font-bold text-[#0D9488] dark:text-teal-400">
                    {{ selectedSpecialtyIds().length }} {{ 'ADMIN.CLINICS.SELECTED_SPECIALTIES' | translate }}
                  </span>
                  <button type="button" (click)="clearSpecialties()"
                          class="text-[11px] font-semibold text-red-500 hover:underline">
                    {{ 'ADMIN.CLINICS.CLEAR_ALL' | translate }}
                  </button>
                </div>
              </div>

              <div *ngIf="selectedSpecialtyObjects().length > 0"
                   class="flex flex-wrap gap-1.5 mb-2.5 p-2.5 rounded-xl bg-[#eef9fa]/80 dark:bg-teal-950/30 border border-[#0D9488]/25">
                <span *ngFor="let sp of selectedSpecialtyObjects()"
                      class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-surface-900 border border-[#0D9488]/30 text-xs font-bold text-[#0A4D68] dark:text-teal-300 shadow-sm">
                  <span>{{ isAr() ? (sp.nameAr || sp.name) : sp.name }}</span>
                  <button type="button" (click)="toggleSpecialty(sp.id)"
                          class="w-4 h-4 rounded-full hover:bg-red-100 dark:hover:bg-red-900/50 text-slate-400 hover:text-red-500 inline-flex items-center justify-center transition-colors">
                    <mat-icon class="!text-[13px] !w-3.5 !h-3.5">close</mat-icon>
                  </button>
                </span>
              </div>

              <div class="rounded-xl border border-surface-200 dark:border-surface-700 bg-white dark:bg-surface-900 overflow-hidden">
                <div class="relative border-b border-surface-200/80 dark:border-surface-700/80">
                  <mat-icon class="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-slate-400 !text-[18px] !w-[18px] !h-[18px]">search</mat-icon>
                  <input type="text"
                         [ngModel]="specialtySearch()"
                         (ngModelChange)="specialtySearch.set($event)"
                         [ngModelOptions]="{standalone: true}"
                         class="w-full bg-transparent ps-9 pe-3 py-2.5 text-sm text-surface-900 dark:text-white placeholder:text-surface-400 focus:outline-none"
                         [placeholder]="'ADMIN.CLINICS.SEARCH_SPECIALTIES' | translate">
                </div>
                <div class="max-h-40 overflow-y-auto p-2 grid grid-cols-1 sm:grid-cols-2 gap-1">
                  <button *ngFor="let sp of filteredSpecialties()"
                          type="button"
                          (click)="toggleSpecialty(sp.id)"
                          class="flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-start text-xs font-semibold transition-all"
                          [ngClass]="isSpecialtySelected(sp.id)
                            ? 'bg-[#eef9fa] dark:bg-teal-950/60 text-[#0A4D68] dark:text-teal-300 border border-[#0D9488]/35'
                            : 'hover:bg-surface-50 dark:hover:bg-surface-800 text-slate-700 dark:text-slate-300 border border-transparent'">
                    <span class="truncate">{{ isAr() ? (sp.nameAr || sp.name) : sp.name }}</span>
                    <mat-icon class="!text-[16px] !w-4 !h-4 shrink-0"
                              [ngClass]="isSpecialtySelected(sp.id) ? 'text-[#0D9488]' : 'text-slate-300 dark:text-slate-600'">
                      {{ isSpecialtySelected(sp.id) ? 'check_circle' : 'radio_button_unchecked' }}
                    </mat-icon>
                  </button>
                  <div *ngIf="filteredSpecialties().length === 0" class="sm:col-span-2 py-4 text-center text-xs text-slate-400">
                    {{ 'COMMON.NO_DATA' | translate }}
                  </div>
                </div>
              </div>
            </div>

            <div>
              <label class="label">{{ 'ADMIN.CLINICS.DESCRIPTION' | translate }}</label>
              <textarea formControlName="description" rows="2" class="input !min-h-[68px]" [placeholder]="'ADMIN.CLINICS.DESCRIPTION_PH' | translate"></textarea>
            </div>
          </div>

          <!-- Section 2: Smart Location & GPS -->
          <div class="form-section">
            <div class="form-section-header justify-between">
              <div class="flex items-center gap-2.5">
                <div class="form-section-icon"><mat-icon class="!text-[18px]">location_on</mat-icon></div>
                <h3 class="form-section-title">{{ isAr() ? 'الموقع الجغرافي والعنوان' : 'Location & GPS' }}</h3>
              </div>
              <button type="button" (click)="detectGps()" [disabled]="loc.locating()"
                      class="quick-chip !py-1.5"
                      [class.quick-chip-active]="form.controls.latitude.value && form.controls.longitude.value">
                <mat-icon class="!text-[15px] !w-4 !h-4">{{ loc.locating() ? 'sync' : 'my_location' }}</mat-icon>
                <span>{{ (form.controls.latitude.value && form.controls.longitude.value) ? (isAr() ? 'تم تحديد GPS' : 'GPS Linked') : (isAr() ? 'تحديد موقعي GPS' : 'Detect GPS') }}</span>
              </button>
            </div>

            <div class="grid sm:grid-cols-2 gap-3.5">
              <div>
                <label class="label">{{ 'ADMIN.CLINICS.GOVERNORATE' | translate }}</label>
                <select class="input" [ngModel]="selectedGovKey()" (ngModelChange)="onGovernorateSelect($event)" [ngModelOptions]="{standalone: true}">
                  <option [ngValue]="''">{{ isAr() ? '— اختر المحافظة —' : '— Select Governorate —' }}</option>
                  <option *ngFor="let g of loc.governorates" [ngValue]="g.key">{{ isAr() ? g.ar : g.en }}</option>
                </select>
              </div>
              <div>
                <label class="label">{{ 'COMMON.CITY' | translate }}</label>
                <select *ngIf="selectedGovAreas().length > 0" class="input" formControlName="city">
                  <option [ngValue]="''">{{ isAr() ? '— اختر المركز / المدينة —' : '— Select Area / City —' }}</option>
                  <option *ngFor="let a of selectedGovAreas()" [value]="isAr() ? a.ar : a.en">{{ isAr() ? a.ar : a.en }}</option>
                </select>
                <input *ngIf="selectedGovAreas().length === 0" formControlName="city" class="input" [placeholder]="isAr() ? 'المدينة أو الحي' : 'City or district'">
              </div>
              <div class="sm:col-span-2">
                <label class="label">{{ 'COMMON.ADDRESS' | translate }}</label>
                <input formControlName="address" class="input" [placeholder]="isAr() ? 'الشارع، رقم المبنى، الدور، علامة مميزة...' : 'Street, building, floor, landmark...'" [class.input-error]="fieldError('address')">
                <small class="field-error" *ngIf="fieldError('address')">{{ fieldError('address') }}</small>
              </div>
            </div>
          </div>

          <!-- Section 3: Contact & Status -->
          <div class="form-section">
            <div class="form-section-header">
              <div class="form-section-icon"><mat-icon class="!text-[18px]">contact_phone</mat-icon></div>
              <h3 class="form-section-title">{{ isAr() ? 'بيانات التواصل والتفعيل' : 'Contact & Availability' }}</h3>
            </div>

            <div class="grid sm:grid-cols-2 gap-3.5">
              <div>
                <label class="label">{{ 'COMMON.PHONE' | translate }}</label>
                <input formControlName="phoneNumber" type="tel" inputmode="tel" dir="ltr" placeholder="01012345678"
                       (input)="normalizePhoneInput()" class="input" [class.input-error]="fieldError('phoneNumber')">
                <small class="field-error" *ngIf="fieldError('phoneNumber')">
                  <mat-icon class="!text-[14px] !w-3.5 !h-3.5">error_outline</mat-icon>{{ fieldError('phoneNumber') }}
                </small>
              </div>
              <div>
                <label class="label">{{ 'COMMON.EMAIL' | translate }}</label>
                <input formControlName="email" type="email" inputmode="email" dir="ltr" placeholder="info&#64;facility.com"
                       class="input" [class.input-error]="fieldError('email')">
                <small class="field-error" *ngIf="fieldError('email')">
                  <mat-icon class="!text-[14px] !w-3.5 !h-3.5">error_outline</mat-icon>{{ fieldError('email') }}
                </small>
              </div>
              <div class="sm:col-span-2">
                <label class="label">{{ 'ADMIN.CLINICS.WEBSITE' | translate }}</label>
                <input formControlName="website" type="url" inputmode="url" dir="ltr" placeholder="https://example.com"
                       class="input" [class.input-error]="fieldError('website')">
                <small class="field-error" *ngIf="fieldError('website')">
                  <mat-icon class="!text-[14px] !w-3.5 !h-3.5">error_outline</mat-icon>{{ fieldError('website') }}
                </small>
              </div>
              <div class="sm:col-span-2">
                <label class="toggle-card">
                  <span class="text-sm font-semibold text-surface-700 dark:text-surface-200">{{ 'COMMON.ACTIVE' | translate }}</span>
                  <input type="checkbox" formControlName="isActive" class="w-5 h-5 rounded">
                </label>
              </div>
            </div>
          </div>

          <div class="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-2">
            <button type="button" (click)="editing = false" class="btn-secondary w-full sm:w-auto">{{ 'COMMON.CANCEL' | translate }}</button>
            <button type="submit" [disabled]="saving()" class="btn-primary w-full sm:w-auto">
              <mat-icon *ngIf="saving()" class="animate-spin">refresh</mat-icon>
              {{ 'COMMON.SAVE' | translate }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `
})
export class AdminClinicsComponent implements OnInit {
  private data = inject(DataService);
  private auth = inject(AuthService);
  private fb = inject(FormBuilder);
  private snack = inject(MatSnackBar);
  private translate = inject(TranslateService);
  private confirmDialog = inject(ConfirmDialogService);
  loc = inject(LocationService);

  loading = signal(true);
  items = signal<ClinicDto[]>([]);
  listSearch = signal('');
  specialties = signal<SpecialtyDto[]>([]);
  selectedSpecialtyIds = signal<number[]>([]);
  specialtySearch = signal('');
  selectedGovKey = signal('');

  selectedGovAreas = computed(() => this.loc.areasForGovernorate(this.selectedGovKey() || null));

  filteredItems = computed(() => {
    const q = this.listSearch().trim().toLowerCase();
    if (!q) return this.items();
    return this.items().filter(c =>
      (c.name || '').toLowerCase().includes(q) ||
      (c.nameAr || '').toLowerCase().includes(q) ||
      (c.city || '').toLowerCase().includes(q) ||
      (c.governorate || '').toLowerCase().includes(q) ||
      this.facilitySpecialties(c).some(s => (s.name || '').toLowerCase().includes(q) || (s.nameAr || '').toLowerCase().includes(q))
    );
  });

  filteredSpecialties = computed(() => {
    const q = this.specialtySearch().trim().toLowerCase();
    const list = this.specialties();
    if (!q) return list;
    return list.filter(s =>
      (s.name || '').toLowerCase().includes(q) ||
      (s.nameAr || '').toLowerCase().includes(q)
    );
  });

  selectedSpecialtyObjects = computed(() => {
    const ids = new Set(this.selectedSpecialtyIds());
    return this.specialties().filter(s => ids.has(s.id));
  });

  editing = false;
  editingItem: ClinicDto | null = null;
  saving = signal(false);
  isAr = signal(false);
  private destroyRef = inject(DestroyRef);
  isClinicAdmin = false;

  form = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    nameAr: [''],
    description: [''],
    address: [''],
    city: [''],
    governorate: [''],
    latitude: [null as number | null],
    longitude: [null as number | null],
    phoneNumber: ['', [smartPhoneValidator()]],
    email: ['', [smartEmailValidator()]],
    website: ['', [smartUrlValidator()]],
    isActive: [true]
  }, { updateOn: 'change' });

  ngOnInit() {
    this.isClinicAdmin = this.auth.hasRole('ClinicAdmin');
    this.isAr.set(this.translate.currentLang === 'ar');
    this.updateValidators(this.isAr());
    this.translate.onLangChange.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(event => {
      this.isAr.set(event.lang === 'ar');
      this.updateValidators(event.lang === 'ar');
    });
    this.load();
    this.loadSpecialties();
  }

  normalizePhoneInput() {
    const ctrl = this.form.controls.phoneNumber;
    const normalized = normalizeArabicDigits(ctrl.value);
    if (normalized !== ctrl.value) {
      ctrl.setValue(normalized, { emitEvent: false });
      ctrl.updateValueAndValidity();
    }
  }

  onGovernorateSelect(govKey: string) {
    this.selectedGovKey.set(govKey);
    const gov = this.loc.governorates.find(g => g.key === govKey);
    this.form.controls.governorate.setValue(gov ? (this.isAr() ? gov.ar : gov.en) : '');
    this.form.controls.city.setValue('');
  }

  async detectGps() {
    const coords = await this.loc.detectMyLocation();
    if (coords) {
      this.form.patchValue({ latitude: coords.lat, longitude: coords.lng });
      this.snack.open(
        this.isAr() ? 'تم تحديد إحداثيات المنشأة بنجاح' : 'Facility GPS coordinates captured',
        this.translate.instant('COMMON.OK'),
        { duration: 2200 }
      );
    }
  }

  facilityLocation(c: ClinicDto): string {
    if (c.address) return c.address;
    return [c.city, c.governorate].filter(Boolean).join(' • ');
  }

  facilitySpecialties(c: ClinicDto): ClinicSpecialtyItemDto[] {
    if (c.specialties && c.specialties.length > 0) return c.specialties;
    if (c.specialtyId && (c.specialtyName || c.specialtyNameAr)) {
      return [{ id: c.specialtyId, name: c.specialtyName || '', nameAr: c.specialtyNameAr }];
    }
    return [];
  }

  isSpecialtySelected(id: number): boolean {
    return this.selectedSpecialtyIds().includes(id);
  }

  toggleSpecialty(id: number) {
    const current = this.selectedSpecialtyIds();
    if (current.includes(id)) {
      this.selectedSpecialtyIds.set(current.filter(x => x !== id));
    } else {
      this.selectedSpecialtyIds.set([...current, id]);
    }
  }

  clearSpecialties() {
    this.selectedSpecialtyIds.set([]);
  }

  updateValidators(isArabic: boolean) {
    const nameCtrl = this.form.controls['name'];
    const nameArCtrl = this.form.controls['nameAr'];
    if (isArabic) {
      nameArCtrl.setValidators([Validators.required, Validators.minLength(2)]);
      nameCtrl.clearValidators();
    } else {
      nameCtrl.setValidators([Validators.required, Validators.minLength(2)]);
      nameArCtrl.clearValidators();
    }
    nameCtrl.updateValueAndValidity({ emitEvent: false });
    nameArCtrl.updateValueAndValidity({ emitEvent: false });
  }

  load() {
    this.loading.set(true);
    if (this.auth.hasRole('ClinicAdmin')) {
      this.data.getMyClinics().subscribe({
        next: clinics => {
          this.items.set(clinics || []);
          this.loading.set(false);
        },
        error: () => this.loading.set(false)
      });
    } else {
      this.data.listClinics(1, 100, undefined, undefined, false).subscribe({
        next: r => { this.items.set(r.items || []); this.loading.set(false); },
        error: () => this.loading.set(false)
      });
    }
  }

  loadSpecialties() {
    this.data.listSpecialties(1, 200, undefined, true).subscribe({
      next: r => this.specialties.set(r.items || [])
    });
  }

  openCreate() {
    this.editingItem = null;
    this.selectedSpecialtyIds.set([]);
    this.specialtySearch.set('');
    this.selectedGovKey.set('');
    this.form.reset({
      name: '', nameAr: '', description: '', address: '', city: '', governorate: '',
      latitude: null, longitude: null, phoneNumber: '', email: '', website: '', isActive: true
    });
    this.updateValidators(this.isAr());
    this.editing = true;
  }

  openEdit(c: ClinicDto) {
    this.editingItem = c;
    const ids = (c.specialtyIds && c.specialtyIds.length > 0)
      ? [...c.specialtyIds]
      : (c.specialties && c.specialties.length > 0)
        ? c.specialties.map(s => s.id)
        : (c.specialtyId ? [c.specialtyId] : []);
    this.selectedSpecialtyIds.set(ids);
    this.specialtySearch.set('');
    const matchedGov = this.loc.governorates.find(g =>
      g.ar === c.governorate || g.en.toLowerCase() === (c.governorate || '').toLowerCase() || g.key === (c.governorate || '').toLowerCase()
    );
    this.selectedGovKey.set(matchedGov?.key || '');
    this.form.reset({
      name: c.name, nameAr: c.nameAr || '', description: c.description || '',
      address: c.address || '', city: c.city || '', governorate: c.governorate || '',
      latitude: c.latitude ?? null, longitude: c.longitude ?? null,
      phoneNumber: c.phoneNumber || '', email: c.email || '', website: c.website || '', isActive: c.isActive
    });
    this.updateValidators(this.isAr());
    this.editing = true;
  }

  save() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving.set(true);
    const item = this.editingItem;
    const ids = this.selectedSpecialtyIds();
    const raw = this.form.getRawValue();
    const payload = {
      ...raw,
      phoneNumber: normalizeArabicDigits(raw.phoneNumber) || null,
      specialtyIds: ids,
      specialtyId: ids.length > 0 ? ids[0] : null
    };
    if (!payload.name && payload.nameAr) payload.name = payload.nameAr;
    if (!payload.nameAr && payload.name) payload.nameAr = payload.name;

    const obs = item
      ? this.data.updateClinic(item.id, payload)
      : this.data.createClinic(payload);
    obs.subscribe({
      next: () => { this.saving.set(false); this.snack.open(this.translate.instant('COMMON.SAVED'), this.translate.instant('COMMON.OK'), { duration: 2000 }); this.editing = false; this.load(); },
      error: err => { this.saving.set(false); this.snack.open(err.error?.message || err.error?.title || this.translate.instant('COMMON.SAVE_FAILED'), this.translate.instant('COMMON.OK'), { duration: 3000 }); }
    });
  }

  fieldError(name: string): string | null {
    const c = this.form.get(name);
    if (!c || !(c.dirty || c.touched) || c.valid) return null;
    if (c.errors?.['required']) return this.translate.instant('COMMON.FIELD_REQUIRED');
    if (c.errors?.['email']) return this.translate.instant('COMMON.INVALID_EMAIL');
    if (c.errors?.['minlength']) return this.translate.instant('COMMON.MIN_LENGTH', { min: c.errors['minlength'].requiredLength });
    if (c.errors?.['phone']) return this.isAr() ? 'أدخل رقم هاتف صحيح (مثل 01012345678)' : 'Enter a valid phone number (e.g. 01012345678)';
    if (c.errors?.['url']) return this.isAr() ? 'أدخل رابط موقع إلكتروني صحيح' : 'Enter a valid website URL';
    if (c.errors?.['pattern']) return this.translate.instant('COMMON.INVALID_FORMAT');
    return this.translate.instant('COMMON.INVALID_VALUE');
  }

  remove(c: ClinicDto) {
    this.confirmDialog.confirm({
      message: this.translate.instant('ADMIN.DELETE_CONFIRM', { name: this.isAr() ? (c.nameAr || c.name) : c.name }),
      variant: 'danger'
    }).subscribe(confirmed => {
      if (!confirmed) return;
      this.data.deleteClinic(c.id).subscribe(() => { this.snack.open(this.translate.instant('COMMON.DELETED'), this.translate.instant('COMMON.OK'), { duration: 2000 }); this.load(); });
    });
  }
}
