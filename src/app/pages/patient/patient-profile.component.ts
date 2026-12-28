import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { DataService } from '../../core/services/data.service';
import { AuthService } from '../../core/services/auth.service';
import { LanguageService } from '../../core/services/language.service';
import { ToastService } from '../../core/services/toast.service';
import { PatientDto } from '../../core/models';
import { normalizeArabicDigits, smartPhoneValidator } from '../../core/validators/smart-validators';

const BLOOD_TYPES: { id: number; label: string; enumName: string }[] = [
  { id: 1, label: 'A+', enumName: 'APositive' },
  { id: 2, label: 'A-', enumName: 'ANegative' },
  { id: 3, label: 'B+', enumName: 'BPositive' },
  { id: 4, label: 'B-', enumName: 'BNegative' },
  { id: 5, label: 'AB+', enumName: 'ABPositive' },
  { id: 6, label: 'AB-', enumName: 'ABNegative' },
  { id: 7, label: 'O+', enumName: 'OPositive' },
  { id: 8, label: 'O-', enumName: 'ONegative' }
];

@Component({
  selector: 'app-patient-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatIconModule, MatButtonModule, TranslateModule],
  template: `
    <div class="space-y-6 pb-4 animate-fade-in">

      <!-- Editorial Header -->
      <header class="pt-1">
        <div class="text-xs font-bold uppercase tracking-wider text-[#0D9488] dark:text-emerald-400 mb-1">
          {{ isAr() ? 'إعدادات الحساب والملف الصحي' : 'Account & Health Identity' }}
        </div>
        <h1 class="text-2xl sm:text-3xl font-black text-surface-900 dark:text-white tracking-tight">
          {{ 'NAV.PROFILE' | translate }}
        </h1>
        <p class="text-xs sm:text-sm text-surface-500 dark:text-surface-400 mt-1">{{ auth.user()?.email }}</p>
      </header>

      <!-- Loading Skeleton -->
      <div *ngIf="!patient()" class="grid lg:grid-cols-12 gap-6">
        <div class="lg:col-span-4 rounded-[28px] bg-white dark:bg-surface-900 border border-surface-200/80 dark:border-surface-800 p-6 space-y-4">
          <div class="skeleton w-20 h-20 rounded-2xl mx-auto"></div>
          <div class="skeleton h-5 w-40 mx-auto rounded-lg"></div>
          <div class="skeleton h-24 w-full rounded-2xl"></div>
        </div>
        <div class="lg:col-span-8 space-y-4">
          <div class="skeleton h-48 w-full rounded-[24px]"></div>
          <div class="skeleton h-48 w-full rounded-[24px]"></div>
        </div>
      </div>

      <div *ngIf="patient()" class="grid lg:grid-cols-12 gap-6 items-start">

        <!-- Left/Start: Digital Patient Health ID + Security (4 cols) -->
        <aside class="lg:col-span-4 space-y-5">
          <!-- Clinical Health ID Card -->
          <div class="bento-dark rounded-[28px] !p-6">
            <div class="pointer-events-none absolute -top-16 -end-16 w-56 h-56 rounded-full bg-[#0D9488]/15 dark:bg-[#0D9488]/30 blur-3xl"></div>

            <div class="relative z-10 flex flex-col items-center text-center">
              <div class="w-20 h-20 rounded-3xl bg-gradient-to-br from-[#14B8A6] to-[#0A4D68] border border-white/25 text-white flex items-center justify-center text-2xl font-black shadow-lg mb-3.5">
                {{ initials() }}
              </div>
              <h2 class="text-lg font-extrabold text-[#0B1F2E] dark:text-white tracking-tight">{{ auth.user()?.fullName }}</h2>
              <p class="text-xs text-[#0D9488] dark:text-emerald-200/85 mt-0.5">{{ patient()?.email }}</p>

              <div class="w-full grid grid-cols-3 gap-2 mt-5 pt-5 border-t border-[#0D9488]/15 dark:border-white/15">
                <div class="rounded-xl bg-white/85 dark:bg-white/8 border border-[#0D9488]/15 dark:border-white/10 p-2.5">
                  <div class="text-[10px] text-surface-500 dark:text-white/55 font-semibold">{{ isAr() ? 'الفصيلة' : 'Blood' }}</div>
                  <div class="text-sm font-black text-rose-600 dark:text-rose-300 mt-0.5 font-mono">{{ selectedBloodLabel() }}</div>
                </div>
                <div class="rounded-xl bg-white/85 dark:bg-white/8 border border-[#0D9488]/15 dark:border-white/10 p-2.5">
                  <div class="text-[10px] text-surface-500 dark:text-white/55 font-semibold">{{ isAr() ? 'العمر' : 'Age' }}</div>
                  <div class="text-sm font-black text-[#0B1F2E] dark:text-white mt-0.5 tabular-nums">
                    {{ patient()?.age ? (patient()!.age + (isAr() ? ' سنة' : ' yrs')) : '—' }}
                  </div>
                </div>
                <div class="rounded-xl bg-white/85 dark:bg-white/8 border border-[#0D9488]/15 dark:border-white/10 p-2.5">
                  <div class="text-[10px] text-surface-500 dark:text-white/55 font-semibold">MRN</div>
                  <div class="text-[11px] font-bold text-[#0A4D68] dark:text-emerald-200 mt-1 font-mono truncate">{{ patient()?.medicalRecordNumber || '—' }}</div>
                </div>
              </div>
            </div>
          </div>

          <!-- Account Security Card -->
          <div class="rounded-[24px] bg-white dark:bg-surface-900 border border-surface-200/80 dark:border-surface-800 p-5 space-y-4">
            <h3 class="text-sm font-extrabold text-surface-900 dark:text-white flex items-center gap-2">
              <span class="w-8 h-8 rounded-xl bg-[#eef9fa] dark:bg-[#0B1F2E]/60 text-[#0A4D68] dark:text-emerald-300 flex items-center justify-center">
                <mat-icon class="!text-[18px]">shield</mat-icon>
              </span>
              <span>{{ isAr() ? 'أمان الحساب' : 'Account Security' }}</span>
            </h3>

            <div class="space-y-3">
              <div class="flex items-center justify-between gap-2 p-3 rounded-xl bg-surface-50 dark:bg-surface-800/60">
                <div class="flex items-center gap-2.5 text-xs font-bold text-surface-700 dark:text-surface-200">
                  <mat-icon class="!text-[18px] text-[#0D9488]">mark_email_read</mat-icon>
                  <span>{{ isAr() ? 'توثيق البريد' : 'Email Status' }}</span>
                </div>
                <span *ngIf="auth.user()?.emailConfirmed" class="badge badge-success">
                  {{ isAr() ? 'موثّق' : 'Verified' }}
                </span>
                <button *ngIf="!auth.user()?.emailConfirmed" type="button" (click)="sendVerification()"
                        [disabled]="securityBusy()" class="btn-secondary btn-sm !py-1 !px-3 rounded-full text-xs">
                  {{ isAr() ? 'توثيق الآن' : 'Verify Now' }}
                </button>
              </div>

              <div class="flex items-center justify-between gap-2 p-3 rounded-xl bg-surface-50 dark:bg-surface-800/60">
                <div class="flex items-center gap-2.5 text-xs font-bold text-surface-700 dark:text-surface-200">
                  <mat-icon class="!text-[18px] text-[#0D9488]">verified_user</mat-icon>
                  <span>{{ isAr() ? 'التحقق بخطوتين (OTP)' : '2FA (Email OTP)' }}</span>
                </div>
                <button type="button" (click)="toggle2fa()" [disabled]="securityBusy()"
                        class="px-3 py-1.5 rounded-full text-xs font-bold transition-all"
                        [ngClass]="auth.user()?.twoFactorEnabled
                          ? 'bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 dark:bg-red-950/40 dark:text-red-300 dark:border-red-800'
                          : 'bg-[#0A4D68] text-white hover:bg-[#083C52]'">
                  {{ auth.user()?.twoFactorEnabled ? (isAr() ? 'تعطيل' : 'Disable') : (isAr() ? 'تفعيل' : 'Enable') }}
                </button>
              </div>
            </div>
          </div>
        </aside>

        <!-- Right/End: Modern Sectioned Profile Form (8 cols) -->
        <div class="lg:col-span-8">
          <form [formGroup]="form" (ngSubmit)="save()" novalidate class="space-y-5">

            <!-- 1. Blood Type Pill Picker + Contact -->
            <div class="rounded-[24px] bg-white dark:bg-surface-900 border border-surface-200/80 dark:border-surface-800 p-5 sm:p-6">
              <div class="flex items-center gap-3 mb-5">
                <span class="w-10 h-10 rounded-2xl bg-[#eef9fa] dark:bg-[#0B1F2E]/60 text-[#0A4D68] dark:text-emerald-300 flex items-center justify-center">
                  <mat-icon>person</mat-icon>
                </span>
                <div>
                  <h3 class="text-base font-extrabold text-surface-900 dark:text-white">{{ 'PATIENT.PERSONAL_INFO' | translate }}</h3>
                  <p class="text-xs text-surface-400">{{ isAr() ? 'فصيلة الدم وبيانات التواصل والطوارئ' : 'Blood type, phone & emergency contact' }}</p>
                </div>
              </div>

              <!-- Interactive Blood Type Pills -->
              <div class="mb-5">
                <label class="label mb-2">{{ 'PATIENT.BLOOD_TYPE' | translate }}</label>
                <div class="grid grid-cols-4 sm:grid-cols-8 gap-2">
                  <button *ngFor="let bt of bloodTypes"
                          type="button"
                          (click)="form.controls.bloodType.setValue(bt.id)"
                          class="py-2.5 rounded-xl border text-xs font-black font-mono transition-all active:scale-95"
                          [ngClass]="form.controls.bloodType.value === bt.id
                            ? 'bg-rose-600 text-white border-rose-600 shadow-md shadow-rose-600/25'
                            : 'bg-surface-50 dark:bg-surface-800 text-surface-700 dark:text-surface-200 border-surface-200 dark:border-surface-700 hover:border-rose-400'">
                    {{ bt.label }}
                  </button>
                </div>
              </div>

              <div class="grid sm:grid-cols-2 gap-4">
                <div>
                  <label class="label">{{ 'PATIENT.PHONE_NUMBER' | translate }}</label>
                  <input formControlName="phoneNumber" type="tel" inputmode="tel" dir="ltr" placeholder="01012345678"
                         (input)="normalizeField('phoneNumber')" class="input" [class.input-error]="phoneError('phoneNumber')" autocomplete="tel">
                  <small class="field-error" *ngIf="phoneError('phoneNumber')">{{ phoneError('phoneNumber') }}</small>
                </div>
                <div>
                  <label class="label">{{ 'PATIENT.EMERGENCY_CONTACT_NAME' | translate }}</label>
                  <input formControlName="emergencyContactName" class="input" [placeholder]="'COMMON.NAME' | translate">
                </div>
                <div class="sm:col-span-2">
                  <label class="label">{{ 'PATIENT.EMERGENCY_CONTACT_PHONE' | translate }}</label>
                  <input formControlName="emergencyContactPhone" type="tel" inputmode="tel" dir="ltr" placeholder="01012345678"
                         (input)="normalizeField('emergencyContactPhone')" class="input sm:max-w-sm" [class.input-error]="phoneError('emergencyContactPhone')" autocomplete="tel">
                  <small class="field-error" *ngIf="phoneError('emergencyContactPhone')">{{ phoneError('emergencyContactPhone') }}</small>
                </div>
              </div>
            </div>

            <!-- 2. Medical History -->
            <div class="rounded-[24px] bg-white dark:bg-surface-900 border border-surface-200/80 dark:border-surface-800 p-5 sm:p-6">
              <div class="flex items-center gap-3 mb-5">
                <span class="w-10 h-10 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 flex items-center justify-center">
                  <mat-icon>medical_services</mat-icon>
                </span>
                <div>
                  <h3 class="text-base font-extrabold text-surface-900 dark:text-white">{{ 'PATIENT.MEDICAL_INFO' | translate }}</h3>
                  <p class="text-xs text-surface-400">{{ isAr() ? 'تساعد الطبيب على تشخيص أدق وأكثر أماناً' : 'Helps doctors provide safer, more accurate care' }}</p>
                </div>
              </div>
              <div class="space-y-4">
                <div>
                  <label class="label">{{ 'PATIENT.ALLERGIES' | translate }}</label>
                  <textarea formControlName="allergies" rows="2" class="input" [placeholder]="'PATIENT.ALLERGIES_PLACEHOLDER' | translate"></textarea>
                  <div class="flex flex-wrap gap-1.5 mt-2">
                    <button *ngFor="let chip of allergyChips()" type="button" (click)="appendChip('allergies', chip)" class="quick-chip">
                      <mat-icon class="!text-[13px] !w-3.5 !h-3.5">add</mat-icon>{{ chip }}
                    </button>
                  </div>
                </div>
                <div>
                  <label class="label">{{ 'PATIENT.CHRONIC_DISEASES' | translate }}</label>
                  <textarea formControlName="chronicDiseases" rows="2" class="input" [placeholder]="'PATIENT.CHRONIC_DISEASES_PLACEHOLDER' | translate"></textarea>
                  <div class="flex flex-wrap gap-1.5 mt-2">
                    <button *ngFor="let chip of conditionChips()" type="button" (click)="appendChip('chronicDiseases', chip)" class="quick-chip">
                      <mat-icon class="!text-[13px] !w-3.5 !h-3.5">add</mat-icon>{{ chip }}
                    </button>
                  </div>
                </div>
                <div>
                  <label class="label">{{ 'PATIENT.CURRENT_MEDICATIONS' | translate }}</label>
                  <textarea formControlName="currentMedications" rows="2" class="input" [placeholder]="'PATIENT.CURRENT_MEDICATIONS_PLACEHOLDER' | translate"></textarea>
                </div>
              </div>
            </div>

            <!-- 3. Insurance -->
            <div class="rounded-[24px] bg-white dark:bg-surface-900 border border-surface-200/80 dark:border-surface-800 p-5 sm:p-6">
              <div class="flex items-center gap-3 mb-5">
                <span class="w-10 h-10 rounded-2xl bg-[#eef9fa] dark:bg-[#0B1F2E]/60 text-[#0D9488] flex items-center justify-center">
                  <mat-icon>health_and_safety</mat-icon>
                </span>
                <div>
                  <h3 class="text-base font-extrabold text-surface-900 dark:text-white">{{ 'PATIENT.INSURANCE' | translate }}</h3>
                  <p class="text-xs text-surface-400">{{ isAr() ? 'بيانات شركة التأمين الصحي الخاصة بك' : 'Your medical insurance details' }}</p>
                </div>
              </div>
              <div class="grid sm:grid-cols-2 gap-4">
                <div>
                  <label class="label">{{ 'PATIENT.INSURANCE_PROVIDER' | translate }}</label>
                  <input formControlName="insuranceProvider" class="input" [placeholder]="'PATIENT.INSURANCE_PROVIDER_PLACEHOLDER' | translate">
                </div>
                <div>
                  <label class="label">{{ 'PATIENT.INSURANCE_POLICY' | translate }}</label>
                  <input formControlName="insurancePolicyNumber" dir="ltr" class="input" [placeholder]="'PATIENT.INSURANCE_POLICY_PLACEHOLDER' | translate">
                </div>
              </div>
            </div>

            <!-- Save Action Bar -->
            <div class="flex items-center justify-end gap-3 pt-1">
              <button type="submit" [disabled]="form.invalid || saving()"
                      class="inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full bg-[#0A4D68] hover:bg-[#083C52] text-white text-sm font-extrabold shadow-[0_8px_20px_-6px_rgba(10,77,104,0.55)] disabled:opacity-50 active:scale-[0.98] transition-all w-full sm:w-auto">
                <span *ngIf="saving()" class="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                <mat-icon *ngIf="!saving()" class="!text-[18px]">save</mat-icon>
                <span>{{ 'COMMON.SAVE' | translate }}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `
})
export class PatientProfileComponent implements OnInit {
  private fb = inject(FormBuilder);
  private data = inject(DataService);
  private toast = inject(ToastService);
  private lang = inject(LanguageService);
  private translate = inject(TranslateService);
  auth = inject(AuthService);

  readonly bloodTypes = BLOOD_TYPES;
  patient = signal<PatientDto | null>(null);
  saving = signal(false);
  securityBusy = signal(false);

  isAr = computed(() => this.lang.currentLang() === 'ar');

  allergyChips = computed(() => this.isAr()
    ? ['البنسلين', 'الأسبرين', 'حساسية موسمية', 'اللاكتوز', 'المكسرات']
    : ['Penicillin', 'Aspirin', 'Seasonal Pollen', 'Lactose', 'Peanuts']);

  conditionChips = computed(() => this.isAr()
    ? ['السكري', 'ارتفاع ضغط الدم', 'الربو', 'أمراض القلب', 'الغدة الدرقية']
    : ['Diabetes', 'Hypertension', 'Asthma', 'Heart Condition', 'Thyroid']);

  form = this.fb.nonNullable.group({
    bloodType: [0],
    allergies: [''],
    chronicDiseases: [''],
    currentMedications: [''],
    emergencyContactName: [''],
    emergencyContactPhone: ['', [smartPhoneValidator()]],
    insuranceProvider: [''],
    insurancePolicyNumber: [''],
    phoneNumber: ['', [smartPhoneValidator()]]
  }, { updateOn: 'change' });

  normalizeField(field: 'phoneNumber' | 'emergencyContactPhone') {
    const ctrl = this.form.controls[field];
    const norm = normalizeArabicDigits(ctrl.value);
    if (norm !== ctrl.value) {
      ctrl.setValue(norm, { emitEvent: false });
      ctrl.updateValueAndValidity();
    }
  }

  phoneError(field: 'phoneNumber' | 'emergencyContactPhone'): string | null {
    const c = this.form.controls[field];
    if (!(c.dirty || c.touched) || c.valid) return null;
    return this.isAr() ? 'أدخل رقم هاتف صحيح (مثل 01012345678)' : 'Enter a valid phone number (e.g. 01012345678)';
  }

  appendChip(field: 'allergies' | 'chronicDiseases', value: string) {
    const ctrl = this.form.controls[field];
    const current = (ctrl.value || '').trim();
    if (!current) {
      ctrl.setValue(value);
      return;
    }
    const parts = current.split(/[،,]/).map(p => p.trim()).filter(Boolean);
    if (!parts.includes(value)) {
      ctrl.setValue([...parts, value].join(this.isAr() ? '، ' : ', '));
    }
  }

  ngOnInit() {
    this.data.getPatientMe().subscribe(p => {
      this.patient.set(p);
      this.form.patchValue({
        bloodType: this.normalizeBloodType(p.bloodType),
        allergies: p.allergies || '',
        chronicDiseases: p.chronicDiseases || '',
        currentMedications: p.currentMedications || '',
        emergencyContactName: p.emergencyContactName || '',
        emergencyContactPhone: p.emergencyContactPhone || '',
        insuranceProvider: p.insuranceProvider || '',
        insurancePolicyNumber: p.insurancePolicyNumber || '',
        phoneNumber: p.phoneNumber || ''
      });
    });
  }

  private normalizeBloodType(raw: unknown): number {
    if (typeof raw === 'number') return raw;
    const match = BLOOD_TYPES.find(b => b.enumName.toLowerCase() === String(raw ?? '').toLowerCase() || String(b.id) === String(raw ?? ''));
    return match ? match.id : 0;
  }

  selectedBloodLabel(): string {
    const id = this.form.controls.bloodType.value;
    return BLOOD_TYPES.find(b => b.id === id)?.label || '—';
  }

  initials(): string {
    const u = this.auth.user();
    return ((u?.firstName?.[0] || '') + (u?.lastName?.[0] || '')).toUpperCase() || '?';
  }

  sendVerification() {
    this.securityBusy.set(true);
    this.auth.sendVerificationEmail().subscribe({
      next: res => {
        this.securityBusy.set(false);
        this.toast.success(res.message || (this.isAr() ? 'تم إرسال رابط التوثيق إلى بريدك الإلكتروني' : 'Verification email sent.'));
      },
      error: err => {
        this.securityBusy.set(false);
        this.toast.error(err?.error?.message || (this.isAr() ? 'تعذر إرسال رابط التوثيق' : 'Failed to send verification email.'));
      }
    });
  }

  toggle2fa() {
    const nextState = !this.auth.user()?.twoFactorEnabled;
    this.securityBusy.set(true);
    this.auth.toggleTwoFactor(nextState).subscribe({
      next: res => {
        this.securityBusy.set(false);
        this.toast.success(res.message || (nextState ? (this.isAr() ? 'تم تفعيل التحقق بخطوتين' : '2FA Enabled') : (this.isAr() ? 'تم تعطيل التحقق بخطوتين' : '2FA Disabled')));
      },
      error: err => {
        this.securityBusy.set(false);
        this.toast.error(err?.error?.message || (this.isAr() ? 'تعذر تحديث إعدادات الأمان' : 'Failed to update 2FA.'));
      }
    });
  }

  save() {
    if (!this.patient()) return;
    this.saving.set(true);
    this.data.updatePatient(this.patient()!.id, this.form.getRawValue()).subscribe({
      next: () => {
        this.saving.set(false);
        this.toast.success(this.translate.instant('PATIENT.SAVED_SUCCESS'));
      },
      error: err => {
        this.saving.set(false);
        this.toast.error(err.error?.message || err.error?.title || this.translate.instant('COMMON.SAVE_FAILED'));
      }
    });
  }
}
