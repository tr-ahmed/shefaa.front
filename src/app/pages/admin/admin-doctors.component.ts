import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { AuthService } from '../../core/services/auth.service';
import { DataService } from '../../core/services/data.service';
import { LanguageService } from '../../core/services/language.service';
import { ClinicDto, DoctorDto, SpecialtyDto } from '../../core/models';
import { ConfirmDialogService } from '../../shared/components/confirm-dialog.component';
import { SearchableSelectComponent, SearchableSelectOption } from '../../shared/components/searchable-select.component';
import { PasswordStrengthComponent } from '../../shared/components/password-strength.component';
import { smartEmailValidator } from '../../core/validators/smart-validators';

@Component({
  selector: 'app-admin-doctors',
  standalone: true,
  imports: [
    CommonModule, FormsModule, ReactiveFormsModule,
    MatIconModule, MatButtonModule, TranslateModule, MatSnackBarModule,
    SearchableSelectComponent, PasswordStrengthComponent
  ],
  template: `
    <div class="page-header">
      <div>
        <h1 class="page-title">{{ 'NAV.DOCTORS' | translate }}</h1>
        <p class="page-subtitle">{{ 'COMMON.MANAGE' | translate }} {{ 'NAV.DOCTORS' | translate }}</p>
      </div>
      <button (click)="openCreate()" class="btn-primary">
        <mat-icon>add</mat-icon> {{ 'COMMON.CREATE' | translate }}
      </button>
    </div>

    <!-- Search & Facility Filter Bar -->
    <div class="card p-3.5 sm:p-4 mb-5 flex flex-col sm:flex-row gap-3">
      <div class="relative flex-1">
        <mat-icon class="absolute start-3 top-1/2 -translate-y-1/2 text-surface-400 !text-[18px] !w-[18px] !h-[18px]">search</mat-icon>
        <input type="search"
               [ngModel]="search()"
               (ngModelChange)="search.set($event)"
               [placeholder]="'COMMON.SEARCH' | translate"
               class="input ps-9 pe-8">
        <button *ngIf="search()" type="button" (click)="search.set('')"
                class="absolute end-2 top-1/2 -translate-y-1/2 p-1 rounded-full text-surface-400 hover:text-surface-600">
          <mat-icon class="!text-[16px] !w-4 !h-4">close</mat-icon>
        </button>
      </div>
      <div *ngIf="clinics().length > 0" class="sm:w-64">
        <select [ngModel]="filterClinicId()" (ngModelChange)="filterClinicId.set($event); load()" class="input">
          <option [ngValue]="null">{{ 'COMMON.ALL' | translate }} — {{ 'NAV.CLINICS' | translate }}</option>
          <option *ngFor="let c of clinics()" [ngValue]="c.id">{{ localizedName(c) }}</option>
        </select>
      </div>
    </div>

    <!-- Loading -->
    <div *ngIf="loading()" class="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
      <div class="card p-5" *ngFor="let i of [1,2,3]">
        <div class="flex items-center gap-3 mb-4">
          <div class="skeleton w-12 h-12 rounded-full"></div>
          <div class="flex-1">
            <div class="skeleton h-5 w-3/4 rounded mb-2"></div>
            <div class="skeleton h-4 w-1/2 rounded"></div>
          </div>
        </div>
        <div class="skeleton h-3 w-full rounded mb-2"></div>
        <div class="skeleton h-3 w-2/3 rounded"></div>
      </div>
    </div>

    <!-- Empty -->
    <div *ngIf="!loading() && filteredItems().length === 0" class="empty-state card p-12">
      <div class="w-16 h-16 rounded-2xl bg-primary-100 text-primary-600 dark:bg-primary-900/40 dark:text-primary-400 flex items-center justify-center mb-4">
        <mat-icon class="text-3xl">person_search</mat-icon>
      </div>
      <p class="text-lg font-medium text-surface-900 dark:text-white mb-1">{{ 'COMMON.NO_DATA' | translate }}</p>
      <p class="text-sm text-surface-500 dark:text-surface-400">{{ 'COMMON.CREATE_FIRST' | translate }} {{ 'NAV.DOCTORS' | translate }}</p>
    </div>

    <!-- Doctor Cards Grid -->
    <div *ngIf="!loading() && filteredItems().length > 0" class="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
      <div *ngFor="let d of filteredItems()" class="card card-hover group p-0 overflow-hidden">
        <div class="relative h-2 bg-gradient-to-r from-[#0A4D68] to-[#0D9488]"></div>
        <div class="p-5">
          <div class="flex items-start gap-3.5 mb-3.5">
            <div class="w-12 h-12 rounded-full bg-gradient-to-br from-[#0A4D68] to-[#0D9488] text-white flex items-center justify-center font-bold text-sm shadow-md flex-shrink-0">
              {{ initials(d.fullName) }}
            </div>
            <div class="flex-1 min-w-0">
              <div class="font-bold text-surface-900 dark:text-white truncate leading-tight">{{ d.fullName }}</div>
              <div class="text-xs text-surface-400 dark:text-surface-500 truncate mt-0.5">{{ d.email }}</div>
            </div>
          </div>

          <!-- Specialty + Assigned Facilities -->
          <div class="flex flex-wrap items-center gap-1.5 mb-3.5">
            <span class="badge badge-info gap-1">
              <mat-icon class="!text-[14px] !w-3.5 !h-3.5">medical_services</mat-icon>
              {{ isAr() ? (d.specialtyNameAr || d.specialtyName) : d.specialtyName }}
            </span>
            <span *ngFor="let cl of d.clinics || []"
                  class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-800">
              <mat-icon class="!text-[13px] !w-3.5 !h-3.5">local_hospital</mat-icon>
              {{ isAr() ? (cl.nameAr || cl.name) : cl.name }}
            </span>
            <span *ngIf="!d.clinics?.length"
                  class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-800">
              <mat-icon class="!text-[13px] !w-3.5 !h-3.5">warning_amber</mat-icon>
              {{ isAr() ? 'غير مربوط بمنشأة' : 'No facility linked' }}
            </span>
          </div>

          <div class="flex items-center justify-between text-xs text-surface-500 dark:text-surface-400 mb-3.5">
            <div class="flex items-center gap-1 text-amber-500">
              <mat-icon class="!text-[16px] !w-4 !h-4">star</mat-icon>
              <span class="font-semibold text-surface-700 dark:text-surface-300">{{ d.rating ? d.rating.toFixed(1) : '—' }}</span>
              <span class="text-surface-400">({{ d.totalReviews }})</span>
            </div>
            <div *ngIf="d.defaultConsultationFee" class="font-semibold text-surface-700 dark:text-surface-200">
              {{ d.defaultConsultationFee }} {{ 'COMMON.CURRENCY' | translate }}
            </div>
          </div>

          <div class="divider"></div>

          <div class="flex items-center justify-between pt-2.5">
            <span class="badge" [class.badge-success]="d.isActive" [class.badge-muted]="!d.isActive">
              {{ d.isActive ? ('COMMON.ACTIVE' | translate) : ('COMMON.INACTIVE' | translate) }}
            </span>
            <div class="flex items-center gap-1">
              <button (click)="openEdit(d)" class="btn-ghost btn-sm">
                <mat-icon>edit</mat-icon>
              </button>
              <button (click)="remove(d)" class="btn-ghost btn-sm text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30">
                <mat-icon>delete</mat-icon>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Create/Edit Modal (Bottom Sheet on Mobile) -->
    <div *ngIf="editing()" class="modal-backdrop" (click)="$event.target === $event.currentTarget && editing.set(false)">
      <div class="modal-sheet">
        <div class="sm:hidden flex justify-center pt-2.5 pb-1 shrink-0">
          <div class="w-10 h-1 rounded-full bg-surface-300 dark:bg-surface-600"></div>
        </div>
        <div class="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-surface-100 dark:border-surface-700/80 shrink-0">
          <h2 class="text-lg sm:text-xl font-bold text-surface-900 dark:text-white">
            {{ editingItem()?.id ? ('COMMON.EDIT' | translate) : ('COMMON.CREATE' | translate) }} {{ 'NAV.DOCTORS' | translate }}
          </h2>
          <button type="button" (click)="editing.set(false)" class="btn-ghost btn-sm rounded-full">
            <mat-icon>close</mat-icon>
          </button>
        </div>

        <form [formGroup]="form" (ngSubmit)="save()" novalidate class="p-5 sm:p-6 overflow-y-auto flex-1 space-y-5">

          <!-- Section 1: Facility & Specialty -->
          <div class="form-section">
            <div class="form-section-header">
              <div class="form-section-icon"><mat-icon class="!text-[18px]">local_hospital</mat-icon></div>
              <h3 class="form-section-title">{{ isAr() ? 'المنشأة الطبية والتخصص' : 'Medical Facility & Specialty' }}</h3>
            </div>
            <div class="grid sm:grid-cols-2 gap-3.5">
              <div>
                <label class="label">
                  {{ 'ADMIN.CLINIC' | translate }}
                  <span *ngIf="isClinicAdmin()" class="text-red-500">*</span>
                </label>
                <app-searchable-select
                  formControlName="clinicId"
                  [options]="clinicOptions()"
                  [clearable]="!isClinicAdmin()"
                  [placeholder]="'ADMIN.CLINIC_DOCTORS.SELECT_CLINIC' | translate">
                </app-searchable-select>
                <small class="field-error" *ngIf="fieldError('clinicId')">{{ fieldError('clinicId') }}</small>
              </div>
              <div>
                <label class="label">{{ 'NAV.SPECIALTIES' | translate }} <span class="text-red-500">*</span></label>
                <app-searchable-select
                  formControlName="specialtyId"
                  [options]="specialtyOptions()"
                  [clearable]="false"
                  [placeholder]="'ADMIN.SELECT_OPTION' | translate">
                </app-searchable-select>
              </div>
            </div>
          </div>

          <!-- Section 2: Account Credentials (Create only) -->
          <div class="form-section" *ngIf="!editingItem()">
            <div class="form-section-header">
              <div class="form-section-icon"><mat-icon class="!text-[18px]">person</mat-icon></div>
              <h3 class="form-section-title">{{ isAr() ? 'بيانات حساب الطبيب' : 'Doctor Account' }}</h3>
            </div>
            <div class="grid sm:grid-cols-2 gap-3.5">
              <div>
                <label class="label">{{ 'AUTH.FIRST_NAME' | translate }} <span class="text-red-500">*</span></label>
                <input formControlName="firstName" class="input" [class.input-error]="fieldError('firstName')" autocomplete="given-name">
                <small class="field-error" *ngIf="fieldError('firstName')">{{ fieldError('firstName') }}</small>
              </div>
              <div>
                <label class="label">{{ 'AUTH.LAST_NAME' | translate }} <span class="text-red-500">*</span></label>
                <input formControlName="lastName" class="input" [class.input-error]="fieldError('lastName')" autocomplete="family-name">
                <small class="field-error" *ngIf="fieldError('lastName')">{{ fieldError('lastName') }}</small>
              </div>
              <div>
                <label class="label">{{ 'AUTH.EMAIL' | translate }} <span class="text-red-500">*</span></label>
                <input type="email" inputmode="email" dir="ltr" formControlName="email" class="input" [class.input-error]="fieldError('email')" placeholder="doctor&#64;facility.com" autocomplete="email">
                <small class="field-error" *ngIf="fieldError('email')">{{ fieldError('email') }}</small>
              </div>
              <div>
                <label class="label">{{ 'AUTH.PASSWORD' | translate }} <span class="text-red-500">*</span></label>
                <div class="relative">
                  <input [type]="showPwd() ? 'text' : 'password'" formControlName="password" class="input pe-11" [class.input-error]="fieldError('password')" autocomplete="new-password">
                  <button type="button" (click)="showPwd.set(!showPwd())" [attr.aria-label]="showPwd() ? 'Hide password' : 'Show password'"
                          class="absolute end-3 top-1/2 -translate-y-1/2 text-surface-400 hover:text-surface-700 dark:hover:text-surface-200 p-1">
                    <mat-icon class="!text-xl !w-5 !h-5">{{ showPwd() ? 'visibility_off' : 'visibility' }}</mat-icon>
                  </button>
                </div>
                <app-password-strength [password]="form.controls.password.value || ''"></app-password-strength>
                <small class="field-error" *ngIf="fieldError('password')">{{ fieldError('password') }}</small>
              </div>
            </div>
          </div>

          <!-- Section 3: Clinical Details & Smart Presets -->
          <div class="form-section">
            <div class="form-section-header">
              <div class="form-section-icon"><mat-icon class="!text-[18px]">medical_information</mat-icon></div>
              <h3 class="form-section-title">{{ isAr() ? 'البيانات المهنية والكشف' : 'Clinical Profile & Consultation' }}</h3>
            </div>
            <div class="grid sm:grid-cols-2 gap-3.5">
              <div>
                <label class="label">{{ 'ADMIN.DOCTORS.LICENSE' | translate }} <span class="text-red-500">*</span></label>
                <input formControlName="licenseNumber" dir="ltr" placeholder="MED-12345" class="input" [class.input-error]="fieldError('licenseNumber')">
                <small class="field-error" *ngIf="fieldError('licenseNumber')">{{ fieldError('licenseNumber') }}</small>
              </div>
              <div>
                <label class="label">{{ 'ADMIN.DOCTORS.EXPERIENCE' | translate }} <span class="text-red-500">*</span></label>
                <input type="number" min="0" max="70" inputmode="numeric" formControlName="yearsOfExperience" class="input" [class.input-error]="fieldError('yearsOfExperience')">
                <small class="field-error" *ngIf="fieldError('yearsOfExperience')">{{ fieldError('yearsOfExperience') }}</small>
              </div>
              <div>
                <label class="label">{{ 'ADMIN.DOCTORS.FEE' | translate }} ({{ 'COMMON.CURRENCY' | translate }}) <span class="text-red-500">*</span></label>
                <input type="number" min="0" inputmode="decimal" formControlName="defaultConsultationFee" class="input" [class.input-error]="fieldError('defaultConsultationFee')">
                <div class="flex flex-wrap gap-1.5 mt-2">
                  <button *ngFor="let fee of feePresets" type="button"
                          (click)="form.controls.defaultConsultationFee.setValue(fee)"
                          class="quick-chip"
                          [class.quick-chip-active]="form.controls.defaultConsultationFee.value === fee">
                    {{ fee }}
                  </button>
                </div>
                <small class="field-error" *ngIf="fieldError('defaultConsultationFee')">{{ fieldError('defaultConsultationFee') }}</small>
              </div>
              <div>
                <label class="label">{{ 'ADMIN.DOCTORS.SLOT' | translate }} <span class="text-red-500">*</span></label>
                <input type="number" min="5" max="240" step="5" inputmode="numeric" formControlName="defaultAppointmentDurationMinutes" class="input" [class.input-error]="fieldError('defaultAppointmentDurationMinutes')">
                <div class="flex flex-wrap gap-1.5 mt-2">
                  <button *ngFor="let slot of slotPresets" type="button"
                          (click)="form.controls.defaultAppointmentDurationMinutes.setValue(slot)"
                          class="quick-chip"
                          [class.quick-chip-active]="form.controls.defaultAppointmentDurationMinutes.value === slot">
                    {{ slot }} {{ isAr() ? 'د' : 'm' }}
                  </button>
                </div>
                <small class="field-error" *ngIf="fieldError('defaultAppointmentDurationMinutes')">{{ fieldError('defaultAppointmentDurationMinutes') }}</small>
              </div>
              <div class="sm:col-span-2">
                <label class="label">{{ 'ADMIN.DOCTORS.BIOGRAPHY' | translate }}</label>
                <textarea formControlName="biography" rows="2" class="input !min-h-[68px]" [placeholder]="isAr() ? 'نبذة مختصرة عن المؤهلات والخبرة الطبية...' : 'Brief overview of qualifications & clinical experience...'"></textarea>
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
            <button type="button" (click)="editing.set(false)" class="btn-secondary w-full sm:w-auto">{{ 'COMMON.CANCEL' | translate }}</button>
            <button type="submit" [disabled]="form.invalid || saving()" class="btn-primary w-full sm:w-auto">
              <mat-icon *ngIf="saving()" class="animate-spin">refresh</mat-icon>
              {{ 'COMMON.SAVE' | translate }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `
})
export class AdminDoctorsComponent implements OnInit {
  private auth = inject(AuthService);
  private data = inject(DataService);
  private lang = inject(LanguageService);
  private fb = inject(FormBuilder);
  private snack = inject(MatSnackBar);
  private translate = inject(TranslateService);
  private confirmDialog = inject(ConfirmDialogService);

  loading = signal(true);
  items = signal<DoctorDto[]>([]);
  specialties = signal<SpecialtyDto[]>([]);
  clinics = signal<ClinicDto[]>([]);
  search = signal('');
  filterClinicId = signal<number | null>(null);
  editing = signal(false);
  editingItem = signal<DoctorDto | null>(null);
  saving = signal(false);
  showPwd = signal(false);
  readonly feePresets = [150, 250, 350, 500, 750];
  readonly slotPresets = [15, 20, 30, 45, 60];

  isAr = computed(() => this.lang.currentLang() === 'ar');
  isClinicAdmin = computed(() => this.auth.hasRole('ClinicAdmin') && !this.auth.hasRole('SystemAdmin'));

  clinicOptions = computed<SearchableSelectOption[]>(() =>
    this.clinics().map(c => ({
      value: c.id,
      label: this.localizedName(c),
      subtitle: c.city || undefined
    }))
  );

  specialtyOptions = computed<SearchableSelectOption[]>(() =>
    this.specialties().map(s => ({
      value: s.id,
      label: this.isAr() ? (s.nameAr || s.name) : s.name,
      subtitle: this.isAr() ? (s.name !== s.nameAr ? s.name : undefined) : (s.nameAr || undefined)
    }))
  );

  filteredItems = computed(() => {
    const q = this.search().trim().toLowerCase();
    if (!q) return this.items();
    return this.items().filter(d =>
      (d.fullName || '').toLowerCase().includes(q) ||
      (d.email || '').toLowerCase().includes(q) ||
      (d.specialtyName || '').toLowerCase().includes(q) ||
      (d.specialtyNameAr || '').toLowerCase().includes(q) ||
      (d.clinics || []).some(c => (c.name || '').toLowerCase().includes(q) || (c.nameAr || '').toLowerCase().includes(q))
    );
  });

  form = this.fb.group({
    clinicId: [null as number | null],
    firstName: ['', [Validators.required, Validators.minLength(2)]],
    lastName: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, smartEmailValidator()]],
    password: ['', [Validators.minLength(8)]],
    specialtyId: [1 as number | null, Validators.required],
    licenseNumber: ['', [Validators.required, Validators.minLength(2)]],
    yearsOfExperience: [0, [Validators.min(0), Validators.max(70)]],
    defaultConsultationFee: [0, [Validators.min(0)]],
    defaultAppointmentDurationMinutes: [30, [Validators.min(5), Validators.max(240)]],
    biography: [''],
    isActive: [true]
  }, { updateOn: 'change' });

  ngOnInit() {
    this.loadClinics();
    this.load();
    this.data.listSpecialties(1, 100).subscribe(r => this.specialties.set(r.items || []));
  }

  loadClinics() {
    if (this.isClinicAdmin()) {
      this.data.getMyClinics().subscribe(list => this.clinics.set(list || []));
    } else {
      this.data.listClinics(1, 100, undefined, undefined, false).subscribe(r => this.clinics.set(r.items || []));
    }
  }

  load() {
    this.loading.set(true);
    this.data.listDoctors(1, 100, undefined, undefined, false, this.filterClinicId() ?? undefined, this.isClinicAdmin()).subscribe({
      next: r => { this.items.set(r.items || []); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  localizedName(item: { name: string; nameAr?: string | null }): string {
    return this.isAr() ? (item.nameAr || item.name) : item.name;
  }

  openCreate() {
    this.editingItem.set(null);
    this.form.controls.firstName.enable({ emitEvent: false });
    this.form.controls.lastName.enable({ emitEvent: false });
    this.form.controls.email.enable({ emitEvent: false });
    this.form.controls.password.enable({ emitEvent: false });
    this.form.controls.clinicId.setValidators(this.isClinicAdmin() ? [Validators.required] : []);
    this.form.controls.clinicId.updateValueAndValidity({ emitEvent: false });

    const defaultClinicId = this.filterClinicId() ?? this.clinics()[0]?.id ?? null;
    this.form.reset({
      clinicId: defaultClinicId,
      firstName: '', lastName: '', email: '', password: '',
      specialtyId: this.specialties()[0]?.id || 1, licenseNumber: '',
      yearsOfExperience: 0, defaultConsultationFee: 0, defaultAppointmentDurationMinutes: 30,
      biography: '', isActive: true
    });
    this.editing.set(true);
  }

  openEdit(d: DoctorDto) {
    this.editingItem.set(d);
    this.form.controls.firstName.disable({ emitEvent: false });
    this.form.controls.lastName.disable({ emitEvent: false });
    this.form.controls.email.disable({ emitEvent: false });
    this.form.controls.password.disable({ emitEvent: false });
    this.form.controls.clinicId.clearValidators();
    this.form.controls.clinicId.updateValueAndValidity({ emitEvent: false });

    const primaryClinic = d.clinics?.find(c => c.isPrimary) ?? d.clinics?.[0] ?? null;
    this.form.reset({
      clinicId: primaryClinic?.id ?? null,
      specialtyId: d.specialtyId, licenseNumber: d.licenseNumber,
      yearsOfExperience: d.yearsOfExperience,
      defaultConsultationFee: d.defaultConsultationFee ?? 0,
      defaultAppointmentDurationMinutes: d.defaultAppointmentDurationMinutes ?? 30,
      biography: d.biography ?? '', isActive: d.isActive,
      firstName: '', lastName: '', email: '', password: ''
    });
    this.editing.set(true);
  }

  save() {
    this.markCreatePasswordRequired();
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.saving.set(true);
    const item = this.editingItem();
    const raw = this.form.getRawValue();
    const obs = item
      ? this.data.updateDoctor(item.id, raw)
      : this.data.createDoctor(raw);
    obs.subscribe({
      next: () => {
        this.saving.set(false);
        this.snack.open(this.translate.instant('COMMON.SAVED'), this.translate.instant('COMMON.OK'), { duration: 2000 });
        this.editing.set(false);
        this.load();
      },
      error: err => {
        this.saving.set(false);
        this.snack.open(err.error?.message || err.error?.title || this.translate.instant('COMMON.SAVE_FAILED'), this.translate.instant('COMMON.OK'), { duration: 3000 });
      }
    });
  }

  private markCreatePasswordRequired() {
    const item = this.editingItem();
    const pwdCtrl = this.form.controls.password;
    if (!item) {
      pwdCtrl.setValidators([Validators.required, Validators.minLength(8)]);
    } else {
      pwdCtrl.setValidators([Validators.minLength(8)]);
    }
    pwdCtrl.updateValueAndValidity({ emitEvent: false });
  }

  fieldError(name: string): string | null {
    const c = this.form.get(name);
    if (!c || !(c.dirty || c.touched) || c.valid) return null;
    if (c.errors?.['required']) return this.translate.instant('COMMON.FIELD_REQUIRED');
    if (c.errors?.['email']) return this.translate.instant('COMMON.INVALID_EMAIL');
    if (c.errors?.['minlength']) return this.translate.instant('COMMON.MIN_LENGTH', { min: c.errors['minlength'].requiredLength });
    if (c.errors?.['min']) return this.translate.instant('COMMON.MIN', { min: c.errors['min'].min });
    if (c.errors?.['max']) return this.translate.instant('COMMON.MAX', { max: c.errors['max'].max });
    return this.translate.instant('COMMON.INVALID_VALUE');
  }

  remove(d: DoctorDto) {
    this.confirmDialog.confirm({
      message: this.translate.instant('ADMIN.DELETE_CONFIRM', { name: d.fullName }),
      variant: 'danger'
    }).subscribe(confirmed => {
      if (!confirmed) return;
      this.data.deleteDoctor(d.id).subscribe(() => {
        this.snack.open(this.translate.instant('COMMON.DELETED'), this.translate.instant('COMMON.OK'), { duration: 2000 });
        this.load();
      });
    });
  }

  initials(n: string) { return n.split(' ').map(x => x[0]).join('').slice(0, 2).toUpperCase(); }
}
