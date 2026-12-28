import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { AuthService } from '../../core/services/auth.service';
import { BillingCycle, ClinicPlanId, FacilityType, SubscriptionService } from '../../core/services/subscription.service';
import { PasswordStrengthComponent } from '../../shared/components/password-strength.component';

const PUBLIC_ROLES: { key: string; icon: string; labelKey: string; descKey: string }[] = [
  { key: 'Patient',     icon: 'person',          labelKey: 'AUTH.PATIENT',         descKey: 'AUTH.PATIENT_DESC' },
  { key: 'ClinicAdmin', icon: 'local_hospital',  labelKey: 'AUTH.CLINIC_OWNER',    descKey: 'AUTH.CLINIC_OWNER_DESC' },
];

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, MatIconModule, TranslateModule, PasswordStrengthComponent],
  template: `
    <div class="w-full max-w-5xl mx-auto py-4">

      <!-- Pending Approval -->
      <div *ngIf="pendingApproval" class="max-w-md mx-auto bg-white dark:bg-surface-900 rounded-3xl border border-surface-200/80 dark:border-surface-800 shadow-soft-xl p-8 sm:p-10 text-center">
        <div class="w-16 h-16 rounded-2xl bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400 mx-auto flex items-center justify-center mb-5">
          <mat-icon class="!text-4xl !w-9 !h-9">hourglass_top</mat-icon>
        </div>
        <h2 class="text-xl font-extrabold text-surface-900 dark:text-white mb-2">{{ 'AUTH.REGISTRATION_PENDING_TITLE' | translate }}</h2>
        <p class="text-sm text-surface-500 dark:text-surface-400 mb-5 leading-relaxed">{{ 'AUTH.REGISTRATION_PENDING_MSG' | translate }}</p>

        <!-- Selected Plan Summary Pill -->
        <div class="rounded-2xl bg-[#E8F8F1] dark:bg-[#132238]/50 border border-[#009A66]/30 p-3.5 mb-6 text-sm">
          <div class="text-xs text-surface-500 dark:text-surface-400 mb-1">{{ 'PLANS.SELECTED_PLAN' | translate }}</div>
          <div class="font-extrabold text-[#065F46] dark:text-emerald-300">
            {{ selectedPlanObj().nameKey | translate }} ·
            {{ sub.priceFor(selectedPlanObj(), billingCycle()) | number }} {{ 'PLANS.PER_MONTH' | translate }}
            ({{ (billingCycle() === 'yearly' ? 'PLANS.YEARLY' : 'PLANS.MONTHLY') | translate }})
          </div>
          <div class="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold mt-1">
            {{ 'PLANS.FREE_TRIAL_BADGE' | translate }}
          </div>
        </div>

        <a routerLink="/auth/login" class="btn-primary w-full !py-3">
          <mat-icon class="!text-lg">login</mat-icon>
          <span>{{ 'AUTH.SIGN_IN' | translate }}</span>
        </a>
      </div>

      <!-- Modern Split Register Card -->
      <div *ngIf="!pendingApproval" class="grid lg:grid-cols-12 bg-white dark:bg-surface-900 rounded-3xl border border-surface-200/80 dark:border-surface-800 shadow-soft-xl overflow-hidden">

        <!-- Visual Brand Side (Desktop) -->
        <div class="hidden lg:flex lg:col-span-5 relative flex-col justify-between p-8 text-white bg-[#065F46] overflow-hidden">
          <div class="absolute inset-0 bg-cover bg-center opacity-30 scale-105"
               style="background-image: url('assets/images/service-partners.jpg');"></div>
          <div class="absolute inset-0 bg-gradient-to-br from-[#065F46]/95 via-[#047857]/90 to-[#009A66]/85"></div>

          <div class="relative z-10">
            <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/25 text-xs font-semibold mb-6">
              <mat-icon class="!text-sm !w-3.5 !h-3.5 text-emerald-200">verified_user</mat-icon>
              <span>{{ 'APP_NAME' | translate }}</span>
            </div>
            <h2 class="text-2xl font-extrabold leading-snug mb-3">
              {{ 'AUTH.REGISTER_TITLE' | translate }}
            </h2>
            <p class="text-sm text-teal-50/85 leading-relaxed">
              {{ 'AUTH.REGISTER_SUBTITLE' | translate }}
            </p>
          </div>

          <div class="relative z-10 space-y-3.5 pt-8 border-t border-white/15">
            <div class="rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15 p-4">
              <div class="flex items-center gap-2.5 font-bold text-sm mb-1">
                <mat-icon class="!text-lg text-emerald-200">event_available</mat-icon>
                <span>{{ 'HOME.SERVICE_BOOKING_TITLE' | translate }}</span>
              </div>
              <p class="text-xs text-teal-50/80 leading-relaxed">{{ 'HOME.SERVICE_BOOKING_DESC' | translate }}</p>
            </div>
            <div class="rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15 p-4">
              <div class="flex items-center gap-2.5 font-bold text-sm mb-1">
                <mat-icon class="!text-lg text-emerald-200">workspace_premium</mat-icon>
                <span>{{ 'PLANS.PAGE_TITLE' | translate }}</span>
              </div>
              <p class="text-xs text-teal-50/80 leading-relaxed">{{ 'PLANS.FREE_TRIAL_BADGE' | translate }}</p>
            </div>
          </div>
        </div>

        <!-- Form Side -->
        <div class="lg:col-span-7 p-5 sm:p-8 lg:p-10">
          <div class="mb-6">
            <div class="lg:hidden w-12 h-12 rounded-2xl bg-gradient-to-br from-[#065F46] to-[#009A66] text-white flex items-center justify-center mb-4 shadow-md">
              <mat-icon>person_add</mat-icon>
            </div>
            <h1 class="text-2xl sm:text-3xl font-extrabold text-surface-900 dark:text-white tracking-tight">
              {{ 'AUTH.REGISTER_TITLE' | translate }}
            </h1>
            <p class="text-sm text-surface-500 dark:text-surface-400 mt-1">
              {{ 'AUTH.REGISTER_SUBTITLE' | translate }}
            </p>
          </div>

          <form [formGroup]="form" (ngSubmit)="submit()" class="space-y-4">

            <!-- Role Selection -->
            <div>
              <label class="label !mb-2">{{ 'AUTH.I_AM_A' | translate }}</label>
              <div class="grid grid-cols-2 gap-3">
                <label *ngFor="let role of publicRoles" class="cursor-pointer select-none">
                  <input type="radio" name="selectedRole" class="sr-only"
                         [checked]="selectedRole() === role.key"
                         (change)="selectRole(role.key)">
                  <div class="relative rounded-2xl border-2 p-3.5 transition-all duration-150 flex items-start gap-2.5 sm:gap-3"
                       [ngClass]="selectedRole() === role.key
                         ? 'border-[#009A66] bg-[#E8F8F1] dark:bg-[#132238]/40 shadow-sm'
                         : 'border-surface-200 dark:border-surface-700 bg-white dark:bg-surface-800/60 hover:border-[#009A66]/40'">
                    <div class="w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors"
                         [ngClass]="selectedRole() === role.key
                           ? 'bg-[#009A66] text-white'
                           : 'bg-surface-100 dark:bg-surface-700 text-surface-500 dark:text-surface-300'">
                      <mat-icon class="!text-xl">{{ role.icon }}</mat-icon>
                    </div>
                    <div class="flex-1 min-w-0">
                      <div class="font-bold text-xs sm:text-sm text-surface-900 dark:text-white leading-tight">
                        {{ role.labelKey | translate }}
                      </div>
                      <div class="text-[11px] text-surface-500 dark:text-surface-400 mt-0.5 line-clamp-2">
                        {{ role.descKey | translate }}
                      </div>
                    </div>
                    <mat-icon *ngIf="selectedRole() === role.key"
                              class="absolute top-2 end-2 text-[#009A66] !text-base !w-4 !h-4">check_circle</mat-icon>
                  </div>
                </label>
              </div>
            </div>

            <!-- Clinic Subscription Plan Picker (Shown when ClinicAdmin is selected) -->
            <div *ngIf="selectedRole() === 'ClinicAdmin'" class="rounded-2xl bg-surface-50/90 dark:bg-surface-800/50 border border-surface-200/80 dark:border-surface-700 p-4 space-y-3.5 animate-fade-in">
              <!-- Facility Type Picker -->
              <div>
                <div class="text-xs font-bold text-[#065F46] dark:text-emerald-300 mb-2 flex items-center gap-1.5">
                  <mat-icon class="!text-base !w-4 !h-4 text-[#009A66]">domain</mat-icon>
                  <span>{{ 'PLANS.SELECT_FACILITY_TYPE' | translate }}</span>
                </div>
                <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <button *ngFor="let ft of facilityTypes"
                          type="button"
                          (click)="selectedFacilityType.set(ft.id)"
                          class="px-2.5 py-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all"
                          [ngClass]="selectedFacilityType() === ft.id
                            ? 'border-[#009A66] bg-[#009A66] text-white shadow-sm'
                            : 'border-surface-200 dark:border-surface-700 bg-white dark:bg-surface-900 text-surface-700 dark:text-surface-300 hover:border-[#009A66]/50'">
                    <mat-icon class="!text-base !w-4 !h-4">{{ ft.icon }}</mat-icon>
                    <span class="truncate">{{ ft.labelKey | translate }}</span>
                  </button>
                </div>
              </div>

              <div class="divider"></div>

              <div class="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div class="font-bold text-sm text-[#065F46] dark:text-emerald-300 flex items-center gap-1.5">
                    <mat-icon class="!text-lg !w-[18px] !h-[18px] text-[#009A66]">workspace_premium</mat-icon>
                    <span>{{ 'PLANS.SELECT_PLAN_LABEL' | translate }}</span>
                  </div>
                  <p class="text-[11px] text-surface-500 dark:text-surface-400 mt-0.5">{{ 'PLANS.SELECT_PLAN_HINT' | translate }}</p>
                </div>

                <!-- Compact Monthly/Yearly Switch -->
                <div class="inline-flex items-center p-1 rounded-xl bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-700 text-xs font-bold">
                  <button type="button" (click)="billingCycle.set('monthly')"
                          class="px-2.5 py-1 rounded-lg transition-colors"
                          [ngClass]="billingCycle() === 'monthly' ? 'bg-[#065F46] text-white' : 'text-surface-500'">
                    {{ 'PLANS.MONTHLY' | translate }}
                  </button>
                  <button type="button" (click)="billingCycle.set('yearly')"
                          class="px-2.5 py-1 rounded-lg transition-colors flex items-center gap-1"
                          [ngClass]="billingCycle() === 'yearly' ? 'bg-[#009A66] text-white' : 'text-surface-500'">
                    <span>{{ 'PLANS.YEARLY' | translate }}</span>
                    <span class="text-[10px] opacity-90">-20%</span>
                  </button>
                </div>
              </div>

              <!-- 3 Selectable Plan Cards -->
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <button *ngFor="let p of sub.plans"
                        type="button"
                        (click)="selectedPlanId.set(p.id)"
                        class="relative text-start rounded-xl border-2 p-3 transition-all"
                        [ngClass]="selectedPlanId() === p.id
                          ? 'border-[#009A66] bg-white dark:bg-surface-900 shadow-md ring-2 ring-[#009A66]/15'
                          : 'border-surface-200/80 dark:border-surface-700 bg-white/70 dark:bg-surface-900/50 hover:border-[#009A66]/40'">
                  <div class="flex items-center justify-between gap-1 mb-1">
                    <span class="font-extrabold text-xs sm:text-sm text-surface-900 dark:text-white">{{ p.nameKey | translate }}</span>
                    <span *ngIf="p.popular" class="px-1.5 py-0.5 rounded-full bg-emerald-100 dark:bg-[#132238]/60 text-[#047857] dark:text-emerald-300 text-[9px] font-extrabold">
                      {{ 'PLANS.MOST_POPULAR' | translate }}
                    </span>
                  </div>
                  <div class="text-base font-extrabold text-[#065F46] dark:text-emerald-300">
                    {{ sub.priceFor(p, billingCycle()) | number }}
                    <span class="text-[10px] font-normal text-surface-500">{{ 'PLANS.PER_MONTH' | translate }}</span>
                  </div>
                  <div class="mt-2 pt-2 border-t border-surface-100 dark:border-surface-800 space-y-1 text-[11px] text-surface-600 dark:text-surface-400">
                    <div class="truncate">• {{ p.doctorsLimitKey | translate }}</div>
                    <div class="truncate">• {{ p.appointmentsLimitKey | translate }}</div>
                  </div>
                </button>
              </div>

              <div class="flex items-center justify-between text-[11px]">
                <span class="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                  <mat-icon class="!text-sm !w-3.5 !h-3.5">check_circle</mat-icon>
                  {{ 'PLANS.FREE_TRIAL_BADGE' | translate }}
                </span>
                <a routerLink="/pricing" class="text-[#009A66] hover:underline font-bold">
                  {{ 'PLANS.COMPARE_ALL' | translate }}
                </a>
              </div>
            </div>

            <!-- Name Row -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label class="label">{{ 'AUTH.FIRST_NAME' | translate }} <span class="text-red-500">*</span></label>
                <div class="relative">
                  <mat-icon class="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-surface-400 !text-xl !w-5 !h-5">person_outline</mat-icon>
                  <input formControlName="firstName" class="input ps-11 py-2.5" [class.input-error]="fieldError('firstName')" autocomplete="given-name">
                </div>
                <small class="text-red-600 dark:text-red-400 text-xs mt-1 block" *ngIf="fieldError('firstName')">{{ fieldError('firstName') }}</small>
              </div>
              <div>
                <label class="label">{{ 'AUTH.LAST_NAME' | translate }} <span class="text-red-500">*</span></label>
                <div class="relative">
                  <mat-icon class="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-surface-400 !text-xl !w-5 !h-5">badge</mat-icon>
                  <input formControlName="lastName" class="input ps-11 py-2.5" [class.input-error]="fieldError('lastName')" autocomplete="family-name">
                </div>
                <small class="text-red-600 dark:text-red-400 text-xs mt-1 block" *ngIf="fieldError('lastName')">{{ fieldError('lastName') }}</small>
              </div>
            </div>

            <!-- Email & Phone Row -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label class="label">{{ 'AUTH.EMAIL' | translate }} <span class="text-red-500">*</span></label>
                <div class="relative">
                  <mat-icon class="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-surface-400 !text-xl !w-5 !h-5">mail_outline</mat-icon>
                  <input formControlName="email" type="email" inputmode="email" dir="ltr" class="input ps-11 py-2.5" [class.input-error]="fieldError('email')" placeholder="name&#64;example.com" autocomplete="email">
                </div>
                <small class="field-error" *ngIf="fieldError('email')">{{ fieldError('email') }}</small>
              </div>
              <div>
                <label class="label">{{ 'AUTH.PHONE' | translate }}</label>
                <div class="relative">
                  <mat-icon class="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-surface-400 !text-xl !w-5 !h-5">phone</mat-icon>
                  <input formControlName="phoneNumber" type="tel" inputmode="tel" dir="ltr" class="input ps-11 py-2.5" [class.input-error]="fieldError('phoneNumber')" placeholder="+20 100 000 0000" autocomplete="tel">
                </div>
                <small class="field-error" *ngIf="fieldError('phoneNumber')">{{ fieldError('phoneNumber') }}</small>
              </div>
            </div>

            <!-- Password -->
            <div>
              <label class="label">{{ 'AUTH.PASSWORD' | translate }} <span class="text-red-500">*</span></label>
              <div class="relative">
                <mat-icon class="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-surface-400 !text-xl !w-5 !h-5">lock_outline</mat-icon>
                <input formControlName="password" [type]="showPwd() ? 'text' : 'password'"
                       class="input ps-11 pe-11 py-2.5"
                       [class.input-error]="fieldError('password')"
                       autocomplete="new-password">
                <button type="button" (click)="showPwd.set(!showPwd())"
                        [attr.aria-label]="showPwd() ? 'Hide password' : 'Show password'"
                        class="absolute end-3 top-1/2 -translate-y-1/2 text-surface-400 hover:text-surface-700 dark:hover:text-surface-200 transition-colors p-1">
                  <mat-icon class="!text-xl !w-5 !h-5">{{ showPwd() ? 'visibility_off' : 'visibility' }}</mat-icon>
                </button>
              </div>
              <app-password-strength [password]="form.controls.password.value"></app-password-strength>
              <small class="field-error" *ngIf="fieldError('password')">{{ fieldError('password') }}</small>
            </div>

            <div *ngIf="error()" class="error-box flex items-center gap-2">
              <mat-icon class="!text-lg !w-[18px] !h-[18px] shrink-0">error_outline</mat-icon>
              <span>{{ error() }}</span>
            </div>

            <button type="submit" [disabled]="form.invalid || !selectedRole() || loading()" class="btn-primary w-full !py-3.5 !text-base mt-1">
              <span *ngIf="loading()" class="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
              <ng-container *ngIf="!loading()">
                <span>{{ 'AUTH.SIGN_UP' | translate }}</span>
                <mat-icon class="!text-lg !w-[18px] !h-[18px] rtl:rotate-180">arrow_forward</mat-icon>
              </ng-container>
            </button>
          </form>

          <div class="mt-6 pt-5 border-t border-surface-100 dark:border-surface-800 text-center text-sm text-surface-600 dark:text-surface-400">
            {{ 'AUTH.ALREADY_HAVE_ACCOUNT' | translate }}
            <a routerLink="/auth/login" class="text-[#009A66] hover:text-[#065F46] dark:text-emerald-300 font-bold ms-1 transition-colors">
              {{ 'AUTH.SIGN_IN' | translate }}
            </a>
          </div>
        </div>
      </div>

      <p class="text-center text-xs text-surface-400 dark:text-surface-500 mt-5">{{ 'AUTH.LOGIN_FOOTER' | translate }}</p>
    </div>
  `
})
export class RegisterComponent implements OnInit {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private translate = inject(TranslateService);
  sub = inject(SubscriptionService);

  loading = signal(false);
  error = signal<string | null>(null);
  showPwd = signal(false);
  pendingApproval = false;

  selectedRole = signal<string>('Patient');
  selectedPlanId = signal<ClinicPlanId>('pro');
  selectedFacilityType = signal<FacilityType>('clinic');
  billingCycle = signal<BillingCycle>('yearly');

  readonly facilityTypes: { id: FacilityType; icon: string; labelKey: string }[] = [
    { id: 'clinic',   icon: 'local_hospital', labelKey: 'DOCTORS.FACILITY_CLINIC' },
    { id: 'center',   icon: 'medical_services', labelKey: 'DOCTORS.FACILITY_CENTER' },
    { id: 'hospital', icon: 'domain',         labelKey: 'DOCTORS.FACILITY_HOSPITAL' },
    { id: 'lab',      icon: 'biotech',        labelKey: 'DOCTORS.FACILITY_LAB' },
  ];

  readonly publicRoles = PUBLIC_ROLES;

  form = this.fb.nonNullable.group({
    firstName:   ['', [Validators.required, Validators.minLength(2)]],
    lastName:    ['', [Validators.required, Validators.minLength(2)]],
    email:       ['', [Validators.required, Validators.email]],
    phoneNumber: ['', [Validators.pattern(/^[+\d\s()-]{6,20}$/)]],
    password:    ['', [Validators.required, Validators.minLength(8)]],
    gender:      [0, Validators.required]
  }, { updateOn: 'change' });

  ngOnInit() {
    this.route.queryParamMap.subscribe(p => {
      const role = p.get('role');
      if (role === 'ClinicAdmin' || role === 'Patient') {
        this.selectedRole.set(role);
      }
      const plan = p.get('plan') as ClinicPlanId | null;
      if (plan === 'starter' || plan === 'pro' || plan === 'enterprise') {
        this.selectedPlanId.set(plan);
      }
      const billing = p.get('billing') as BillingCycle | null;
      if (billing === 'monthly' || billing === 'yearly') {
        this.billingCycle.set(billing);
      }
    });
  }

  selectedPlanObj() {
    return this.sub.getPlan(this.selectedPlanId());
  }

  selectRole(roleKey: string): void {
    this.selectedRole.set(roleKey);
  }

  fieldError(name: string): string | null {
    const c = this.form.get(name);
    if (!c || !(c.dirty || c.touched) || c.valid) return null;
    if (c.errors?.['required'])   return this.translate.instant('COMMON.FIELD_REQUIRED');
    if (c.errors?.['email'])      return this.translate.instant('COMMON.INVALID_EMAIL');
    if (c.errors?.['minlength'])  return this.translate.instant('COMMON.MIN_LENGTH', { min: c.errors['minlength'].requiredLength });
    if (c.errors?.['pattern'])    return this.translate.instant('COMMON.INVALID_FORMAT');
    return this.translate.instant('COMMON.INVALID_VALUE');
  }

  submit() {
    if (this.form.invalid || !this.selectedRole()) {
      this.form.markAllAsTouched();
      return;
    }

    const roles = [this.selectedRole()];
    const userType = this.resolveUserType(roles);

    if (roles.includes('ClinicAdmin')) {
      this.sub.saveSelection(this.selectedPlanId(), this.billingCycle(), this.selectedFacilityType());
    }

    this.loading.set(true);
    this.error.set(null);

    const raw = this.form.getRawValue();
    this.auth.register({ ...raw, roles, userType }).subscribe({
      next: (res) => {
        this.loading.set(false);
        if (res.success) {
          if (roles.includes('ClinicAdmin')) {
            this.pendingApproval = true;
          } else {
            this.auth.redirectByRole();
          }
        } else {
          this.error.set(res.message || this.translate.instant('COMMON.SAVE_FAILED'));
        }
      },
      error: (err) => {
        this.loading.set(false);
        if (err.error?.errors?.length) this.error.set(err.error.errors.join(', '));
        else if (err.error?.message)   this.error.set(err.error.message);
        else                           this.error.set(this.translate.instant('COMMON.ERROR_OCCURRED'));
      }
    });
  }

  private resolveUserType(roles: string[]): number {
    if (roles.includes('SystemAdmin')) return 5;
    if (roles.includes('ClinicAdmin')) return 4;
    if (roles.includes('ClinicStaff')) return 3;
    if (roles.includes('Doctor'))      return 2;
    return 1;
  }
}
