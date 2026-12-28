import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { DataService } from '../../core/services/data.service';
import { AuthService } from '../../core/services/auth.service';
import { LocationService } from '../../core/services/location.service';
import { ClinicDto, ClinicSpecialtyItemDto, SpecialtyDto } from '../../core/models';
import { ConfirmDialogService } from '../../shared/components/confirm-dialog.component';

@Component({
  selector: 'app-admin-clinics',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, MatIconModule, MatButtonModule, TranslateModule, MatSnackBarModule],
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
    <div *ngIf="!loading() && items().length === 0" class="empty-state card p-12">
      <div class="w-16 h-16 rounded-2xl bg-[#E8F8F1] text-[#009A66] dark:bg-emerald-900/40 dark:text-emerald-400 flex items-center justify-center mb-4">
        <mat-icon class="text-3xl">local_hospital</mat-icon>
      </div>
      <p class="text-lg font-medium text-slate-900 dark:text-white mb-1">{{ 'COMMON.NO_DATA' | translate }}</p>
      <p class="text-sm text-slate-500 dark:text-slate-400">{{ 'COMMON.CREATE_FIRST' | translate }} {{ 'NAV.CLINICS' | translate }}</p>
    </div>

    <!-- Medical Facility Cards Grid -->
    <div *ngIf="!loading() && items().length > 0" class="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
      <div *ngFor="let c of items()" class="card card-hover group p-0 overflow-hidden flex flex-col">
        <div class="relative h-1.5 bg-gradient-to-r from-[#009A66] via-[#0FB87E] to-[#E12D42]"></div>
        <div class="p-5 flex-1 flex flex-col">
          <div class="flex items-start justify-between mb-3">
            <div class="flex items-center gap-3 min-w-0">
              <div class="w-11 h-11 rounded-xl bg-[#E8F8F1] text-[#065F46] dark:bg-emerald-950/60 dark:text-emerald-300 border border-[#009A66]/20 flex items-center justify-center shadow-sm shrink-0">
                <mat-icon>local_hospital</mat-icon>
              </div>
              <div class="min-w-0">
                <div class="font-bold text-[#132238] dark:text-white leading-tight truncate">{{ isAr() ? (c.nameAr || c.name) : c.name }}</div>
                <div *ngIf="c.nameAr && c.name !== c.nameAr" class="text-xs text-slate-400 dark:text-slate-500 mt-0.5 truncate">{{ isAr() ? c.name : c.nameAr }}</div>
              </div>
            </div>
          </div>

          <!-- Multiple Specialties Badges -->
          <div *ngIf="facilitySpecialties(c).length > 0" class="flex flex-wrap gap-1.5 mb-3">
            <span *ngFor="let sp of facilitySpecialties(c).slice(0, 4)" class="badge badge-info !text-[11px]">
              {{ isAr() ? (sp.nameAr || sp.name) : (sp.name || sp.nameAr) }}
            </span>
            <span *ngIf="facilitySpecialties(c).length > 4"
                  class="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#FFF1F2] text-[#E12D42] border border-[#E12D42]/20 dark:bg-rose-950/50 dark:text-rose-300">
              +{{ facilitySpecialties(c).length - 4 }}
            </span>
          </div>

          <p *ngIf="facilityLocation(c)" class="text-xs sm:text-sm text-slate-500 dark:text-slate-400 line-clamp-2 mb-4 leading-relaxed">
            {{ facilityLocation(c) }}
          </p>

          <div class="flex-1"></div>
          <div class="divider mb-3"></div>

          <div class="flex items-center justify-between pt-1">
            <div class="flex items-center gap-3">
              <div class="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                <mat-icon class="text-[18px]">medical_information</mat-icon>
                <span class="text-sm font-semibold">{{ c.doctorsCount }}</span>
              </div>
              <span class="badge" [class.badge-success]="c.isActive" [class.badge-muted]="!c.isActive">
                {{ c.isActive ? ('COMMON.ACTIVE' | translate) : ('COMMON.INACTIVE' | translate) }}
              </span>
            </div>
            <div class="flex items-center gap-1">
              <button (click)="openEdit(c)" class="btn-ghost btn-sm">
                <mat-icon>edit</mat-icon>
              </button>
              <button (click)="remove(c)" class="btn-ghost btn-sm text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30">
                <mat-icon>delete</mat-icon>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Create/Edit Modal (Bottom Sheet on Mobile, Centered on Desktop) -->
    <div *ngIf="editing" class="modal-backdrop" (click)="$event.target === $event.currentTarget && (editing = false)">
      <div class="modal-sheet">
        <!-- Mobile Drag Handle -->
        <div class="sm:hidden flex justify-center pt-2.5 pb-1 shrink-0">
          <div class="w-10 h-1 rounded-full bg-surface-300 dark:bg-surface-600"></div>
        </div>
        <div class="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-surface-100 dark:border-surface-700/80 shrink-0">
          <h2 class="text-lg sm:text-xl font-bold text-[#132238] dark:text-white">
            {{ editingItem?.id ? ('COMMON.EDIT' | translate) : ('COMMON.CREATE' | translate) }} {{ 'NAV.CLINICS' | translate }}
          </h2>
          <button type="button" (click)="editing = false" class="btn-ghost btn-sm rounded-full">
            <mat-icon>close</mat-icon>
          </button>
        </div>
        <form [formGroup]="form" class="p-5 sm:p-6 overflow-y-auto flex-1">
          <div class="grid sm:grid-cols-2 gap-4">
            <div class="sm:col-span-2">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div [class.order-2]="isAr()" [class.order-1]="!isAr()">
                  <label class="label">{{ 'COMMON.NAME' | translate }} (EN) <span *ngIf="!isAr()" class="text-red-500">*</span></label>
                  <input formControlName="name" class="input" [class.input-error]="fieldError('name')">
                  <small class="text-red-500 dark:text-red-400 text-xs mt-1 block" *ngIf="fieldError('name')">{{ fieldError('name') }}</small>
                </div>
                <div [class.order-1]="isAr()" [class.order-2]="!isAr()">
                  <label class="label">{{ 'ADMIN.CLINICS.NAME_AR' | translate }} <span *ngIf="isAr()" class="text-red-500">*</span></label>
                  <input formControlName="nameAr" class="input" dir="rtl" [class.input-error]="fieldError('nameAr')">
                  <small class="text-red-500 dark:text-red-400 text-xs mt-1 block" *ngIf="fieldError('nameAr')">{{ fieldError('nameAr') }}</small>
                </div>
              </div>
            </div>

            <!-- Multi-Specialty Picker with Search & Removable Chips -->
            <div class="sm:col-span-2">
              <div class="flex items-center justify-between gap-2 mb-1.5">
                <label class="label !mb-0">{{ 'ADMIN.CLINICS.SPECIALTY' | translate }}</label>
                <div *ngIf="selectedSpecialtyIds().length > 0" class="flex items-center gap-2">
                  <span class="text-[11px] font-bold text-[#009A66] dark:text-emerald-400">
                    {{ selectedSpecialtyIds().length }} {{ 'ADMIN.CLINICS.SELECTED_SPECIALTIES' | translate }}
                  </span>
                  <button type="button" (click)="clearSpecialties()"
                          class="text-[11px] font-semibold text-[#E12D42] hover:underline">
                    {{ 'ADMIN.CLINICS.CLEAR_ALL' | translate }}
                  </button>
                </div>
              </div>

              <!-- Selected Chips -->
              <div *ngIf="selectedSpecialtyObjects().length > 0"
                   class="flex flex-wrap gap-1.5 mb-2.5 p-2.5 rounded-xl bg-[#E8F8F1]/70 dark:bg-emerald-950/30 border border-[#009A66]/20">
                <span *ngFor="let sp of selectedSpecialtyObjects()"
                      class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-surface-900 border border-[#009A66]/30 text-xs font-bold text-[#065F46] dark:text-emerald-300 shadow-sm">
                  <span>{{ isAr() ? (sp.nameAr || sp.name) : sp.name }}</span>
                  <button type="button" (click)="toggleSpecialty(sp.id)"
                          class="w-4 h-4 rounded-full hover:bg-rose-100 dark:hover:bg-rose-900/50 text-slate-400 hover:text-[#E12D42] inline-flex items-center justify-center transition-colors">
                    <mat-icon class="!text-[13px] !w-3.5 !h-3.5">close</mat-icon>
                  </button>
                </span>
              </div>

              <!-- Search + Checkable List -->
              <div class="rounded-xl border border-surface-200 dark:border-surface-700 bg-surface-50/40 dark:bg-surface-900/50 overflow-hidden">
                <div class="relative border-b border-surface-200/80 dark:border-surface-700/80">
                  <mat-icon class="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-slate-400 !text-[18px] !w-[18px] !h-[18px]">search</mat-icon>
                  <input type="text"
                         [ngModel]="specialtySearch()"
                         (ngModelChange)="specialtySearch.set($event)"
                         [ngModelOptions]="{standalone: true}"
                         class="w-full bg-white dark:bg-surface-900 ps-9 pe-3 py-2.5 text-sm text-surface-900 dark:text-white placeholder:text-surface-400 focus:outline-none"
                         [placeholder]="'ADMIN.CLINICS.SEARCH_SPECIALTIES' | translate">
                </div>
                <div class="max-h-44 overflow-y-auto p-2 grid grid-cols-1 sm:grid-cols-2 gap-1">
                  <button *ngFor="let sp of filteredSpecialties()"
                          type="button"
                          (click)="toggleSpecialty(sp.id)"
                          class="flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-start text-xs font-semibold transition-all"
                          [ngClass]="isSpecialtySelected(sp.id)
                            ? 'bg-[#E8F8F1] dark:bg-emerald-950/60 text-[#065F46] dark:text-emerald-300 border border-[#009A66]/35'
                            : 'hover:bg-white dark:hover:bg-surface-800 text-slate-700 dark:text-slate-300 border border-transparent'">
                    <span class="truncate">{{ isAr() ? (sp.nameAr || sp.name) : sp.name }}</span>
                    <mat-icon class="!text-[16px] !w-4 !h-4 shrink-0"
                              [ngClass]="isSpecialtySelected(sp.id) ? 'text-[#009A66]' : 'text-slate-300 dark:text-slate-600'">
                      {{ isSpecialtySelected(sp.id) ? 'check_circle' : 'radio_button_unchecked' }}
                    </mat-icon>
                  </button>
                  <div *ngIf="filteredSpecialties().length === 0" class="sm:col-span-2 py-4 text-center text-xs text-slate-400">
                    {{ 'COMMON.NO_DATA' | translate }}
                  </div>
                </div>
              </div>
            </div>

            <div class="sm:col-span-2">
              <label class="label">{{ 'ADMIN.CLINICS.DESCRIPTION' | translate }}</label>
              <textarea formControlName="description" rows="2" class="input !min-h-[72px]" [placeholder]="'ADMIN.CLINICS.DESCRIPTION_PH' | translate"></textarea>
            </div>

            <div>
              <label class="label">{{ 'COMMON.PHONE' | translate }}</label>
              <input formControlName="phoneNumber" type="tel" inputmode="tel" class="input" [class.input-error]="fieldError('phoneNumber')">
              <small class="text-red-500 dark:text-red-400 text-xs mt-1 block" *ngIf="fieldError('phoneNumber')">{{ fieldError('phoneNumber') }}</small>
            </div>
            <div>
              <label class="label">{{ 'COMMON.EMAIL' | translate }}</label>
              <input formControlName="email" type="email" inputmode="email" class="input" [class.input-error]="fieldError('email')">
              <small class="text-red-500 dark:text-red-400 text-xs mt-1 block" *ngIf="fieldError('email')">{{ fieldError('email') }}</small>
            </div>
            <div>
              <label class="label">{{ 'ADMIN.CLINICS.GOVERNORATE' | translate }}</label>
              <input formControlName="governorate" list="shefaa-gov-list" class="input">
              <datalist id="shefaa-gov-list">
                <option *ngFor="let g of loc.governorates" [value]="isAr() ? g.ar : g.en"></option>
              </datalist>
            </div>
            <div>
              <label class="label">{{ 'COMMON.CITY' | translate }}</label>
              <input formControlName="city" class="input">
            </div>
            <div class="sm:col-span-2">
              <label class="label">{{ 'COMMON.ADDRESS' | translate }}</label>
              <input formControlName="address" class="input" [class.input-error]="fieldError('address')">
              <small class="text-red-500 dark:text-red-400 text-xs mt-1 block" *ngIf="fieldError('address')">{{ fieldError('address') }}</small>
            </div>
            <div class="sm:col-span-2">
              <label class="label">{{ 'ADMIN.CLINICS.WEBSITE' | translate }}</label>
              <input formControlName="website" type="url" inputmode="url" class="input" [class.input-error]="fieldError('website')">
              <small class="text-red-500 dark:text-red-400 text-xs mt-1 block" *ngIf="fieldError('website')">{{ fieldError('website') }}</small>
            </div>

            <div class="sm:col-span-2">
              <label class="flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
                <input type="checkbox" formControlName="isActive" class="w-4 h-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500">
                {{ 'COMMON.ACTIVE' | translate }}
              </label>
            </div>

            <div class="sm:col-span-2 flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-3 border-t border-slate-200 dark:border-slate-700">
              <button type="button" (click)="editing = false" class="btn-secondary w-full sm:w-auto">{{ 'COMMON.CANCEL' | translate }}</button>
              <button type="button" (click)="save()" [disabled]="saving()" class="btn-primary w-full sm:w-auto">
                <mat-icon *ngIf="saving()" class="animate-spin">refresh</mat-icon>
                {{ 'COMMON.SAVE' | translate }}
              </button>
            </div>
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
  specialties = signal<SpecialtyDto[]>([]);
  selectedSpecialtyIds = signal<number[]>([]);
  specialtySearch = signal('');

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
    phoneNumber: ['', [Validators.pattern(/^[+\d\s()-]{6,20}$/)]],
    email: ['', [Validators.email]],
    website: ['', [Validators.pattern(/^(https?:\/\/)?[\w.-]+\.[a-z]{2,}.*$/i)]],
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
    this.form.reset({ name: '', nameAr: '', description: '', address: '', city: '', governorate: '', phoneNumber: '', email: '', website: '', isActive: true });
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
    this.form.reset({
      name: c.name, nameAr: c.nameAr || '', description: c.description || '',
      address: c.address || '', city: c.city || '', governorate: c.governorate || '',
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
    const payload = {
      ...this.form.getRawValue(),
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
