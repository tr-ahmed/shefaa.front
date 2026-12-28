import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { AuthService } from '../../core/services/auth.service';
import { ShefaaLogoComponent } from '../../shared/components/shefaa-logo.component';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterLink, MatIconModule, TranslateModule, ShefaaLogoComponent],
  template: `
    <div class="w-full max-w-4xl mx-auto py-4">

      <!-- Pending Approval State -->
      <div *ngIf="pendingApproval()" class="max-w-md mx-auto bg-white dark:bg-surface-900 rounded-3xl border border-surface-200/80 dark:border-surface-800 shadow-soft-xl p-8 sm:p-10 text-center">
        <div class="w-16 h-16 rounded-2xl bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400 mx-auto flex items-center justify-center mb-5">
          <mat-icon class="!text-4xl !w-9 !h-9">hourglass_top</mat-icon>
        </div>
        <h2 class="text-xl font-extrabold text-surface-900 dark:text-white mb-2">{{ 'AUTH.REGISTRATION_PENDING_TITLE' | translate }}</h2>
        <p class="text-sm text-surface-500 dark:text-surface-400 mb-6 leading-relaxed">{{ 'AUTH.REGISTRATION_PENDING_HINT' | translate }}</p>
        <button type="button" class="btn-primary w-full !py-3" (click)="pendingApproval.set(false)">
          <mat-icon class="!text-lg">login</mat-icon>
          <span>{{ 'AUTH.SIGN_IN' | translate }}</span>
        </button>
      </div>

      <!-- Two-Factor Authentication Step -->
      <div *ngIf="twoFactorEmail()" class="max-w-md mx-auto bg-white dark:bg-surface-900 rounded-3xl border border-surface-200/80 dark:border-surface-800 shadow-soft-xl p-8 sm:p-10">
        <div class="w-14 h-14 rounded-2xl bg-primary-100 dark:bg-primary-900/40 text-primary-600 dark:text-primary-400 mx-auto flex items-center justify-center mb-4">
          <mat-icon class="!text-3xl">verified_user</mat-icon>
        </div>
        <h2 class="text-xl font-extrabold text-center text-surface-900 dark:text-white mb-2">Two-Factor Verification</h2>
        <p class="text-sm text-center text-surface-500 dark:text-surface-400 mb-6">
          Enter the verification code sent to <strong>{{ twoFactorEmail() }}</strong>
        </p>
        <div class="space-y-4">
          <input [(ngModel)]="twoFactorCode" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="10" class="input text-center font-mono text-lg tracking-widest py-3" placeholder="000000">
          <div *ngIf="error()" class="error-box flex items-center gap-2">
            <mat-icon class="!text-lg shrink-0">error_outline</mat-icon>
            <span>{{ error() }}</span>
          </div>
          <button type="button" (click)="submitTwoFactor()" [disabled]="loading() || !twoFactorCode.trim()" class="btn-primary w-full !py-3">
            Verify &amp; Sign In
          </button>
          <button type="button" (click)="twoFactorEmail.set(null); error.set(null)" class="btn-secondary w-full !py-2.5 text-sm">
            Back to Login
          </button>
        </div>
      </div>

      <!-- Modern Split Auth Card -->
      <div *ngIf="!pendingApproval() && !twoFactorEmail()" class="grid lg:grid-cols-12 bg-white dark:bg-surface-900 rounded-3xl border border-surface-200/80 dark:border-surface-800 shadow-soft-xl overflow-hidden">

        <!-- Visual Brand Side (Desktop) -->
        <div class="hidden lg:flex lg:col-span-5 relative flex-col justify-between p-8 text-white bg-[#0A4D68] overflow-hidden">
          <div class="absolute inset-0 bg-cover bg-center opacity-30 scale-105"
               style="background-image: url('assets/images/hero-clinic.jpg');"></div>
          <div class="absolute inset-0 bg-gradient-to-br from-[#0A4D68]/95 via-[#0B667A]/90 to-[#0D9488]/85"></div>

          <div class="relative z-10">
            <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/25 text-xs font-semibold mb-6">
              <mat-icon class="!text-sm !w-3.5 !h-3.5 text-emerald-200">verified_user</mat-icon>
              <span>{{ 'APP_TAGLINE' | translate }}</span>
            </div>
            <h2 class="text-2xl font-extrabold leading-snug mb-3">
              {{ 'HOME.HERO_MAIN_LINE' | translate }}
            </h2>
            <p class="text-sm text-teal-50/85 leading-relaxed">
              {{ 'HOME.HERO_SUBTITLE' | translate }}
            </p>
          </div>

          <div class="relative z-10 space-y-3 pt-8 border-t border-white/15">
            <div class="flex items-center gap-2.5 text-sm text-white/95">
              <div class="w-6 h-6 rounded-full bg-white/15 flex items-center justify-center shrink-0">
                <mat-icon class="!text-sm !w-3.5 !h-3.5 text-emerald-200">check</mat-icon>
              </div>
              <span>{{ 'HOME.FEATURE_1_TITLE' | translate }}</span>
            </div>
            <div class="flex items-center gap-2.5 text-sm text-white/95">
              <div class="w-6 h-6 rounded-full bg-white/15 flex items-center justify-center shrink-0">
                <mat-icon class="!text-sm !w-3.5 !h-3.5 text-emerald-200">check</mat-icon>
              </div>
              <span>{{ 'HOME.FEATURE_2_TITLE' | translate }}</span>
            </div>
            <div class="flex items-center gap-2.5 text-sm text-white/95">
              <div class="w-6 h-6 rounded-full bg-white/15 flex items-center justify-center shrink-0">
                <mat-icon class="!text-sm !w-3.5 !h-3.5 text-emerald-200">check</mat-icon>
              </div>
              <span>{{ 'HOME.FEATURE_3_TITLE' | translate }}</span>
            </div>
          </div>
        </div>

        <!-- Form Side -->
        <div class="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center">
          <div class="mb-7">
            <div class="lg:hidden mb-4">
              <app-shefaa-logo size="lg" variant="color"></app-shefaa-logo>
            </div>
            <h1 class="text-2xl sm:text-3xl font-extrabold text-surface-900 dark:text-white tracking-tight">
              {{ 'AUTH.LOGIN_TITLE' | translate }}
            </h1>
            <p class="text-sm text-surface-500 dark:text-surface-400 mt-1.5">
              {{ 'AUTH.LOGIN_SUBTITLE' | translate }}
            </p>
          </div>

          <form [formGroup]="form" (ngSubmit)="submit()" class="space-y-4">
            <!-- Email -->
            <div>
              <label class="label">{{ 'AUTH.EMAIL' | translate }} <span class="text-red-500">*</span></label>
              <div class="relative">
                <mat-icon class="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-surface-400 !text-xl !w-5 !h-5">mail_outline</mat-icon>
                <input formControlName="email" type="email"
                       class="input ps-11 py-3"
                       [class.input-error]="fieldError('email')"
                       placeholder="name&#64;example.com" autocomplete="email">
              </div>
              <small class="text-red-600 dark:text-red-400 text-xs mt-1 block" *ngIf="fieldError('email')">{{ fieldError('email') }}</small>
            </div>

            <!-- Password -->
            <div>
              <div class="flex justify-between items-center mb-1.5">
                <label class="label !mb-0">{{ 'AUTH.PASSWORD' | translate }} <span class="text-red-500">*</span></label>
                <a routerLink="/auth/forgot-password" class="text-xs font-semibold text-[#0D9488] hover:text-[#0A4D68] dark:text-emerald-300 transition-colors">
                  {{ 'AUTH.FORGOT_PASSWORD' | translate }}
                </a>
              </div>
              <div class="relative">
                <mat-icon class="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-surface-400 !text-xl !w-5 !h-5">lock_outline</mat-icon>
                <input formControlName="password" [type]="showPwd() ? 'text' : 'password'"
                       class="input ps-11 pe-11 py-3"
                       [class.input-error]="fieldError('password')"
                       autocomplete="current-password">
                <button type="button" (click)="showPwd.set(!showPwd())"
                        class="absolute end-3 top-1/2 -translate-y-1/2 text-surface-400 hover:text-surface-700 dark:hover:text-surface-200 transition-colors p-1">
                  <mat-icon class="!text-xl !w-5 !h-5">{{ showPwd() ? 'visibility_off' : 'visibility' }}</mat-icon>
                </button>
              </div>
              <small class="text-red-600 dark:text-red-400 text-xs mt-1 block" *ngIf="fieldError('password')">{{ fieldError('password') }}</small>
            </div>

            <div *ngIf="error()" class="error-box flex items-center gap-2">
              <mat-icon class="!text-lg !w-[18px] !h-[18px] shrink-0">error_outline</mat-icon>
              <span>{{ error() }}</span>
            </div>

            <button type="submit" [disabled]="form.invalid || loading()" class="btn-primary w-full !py-3.5 !text-base mt-2">
              <span *ngIf="loading()" class="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
              <ng-container *ngIf="!loading()">
                <span>{{ 'AUTH.SIGN_IN' | translate }}</span>
                <mat-icon class="!text-lg !w-[18px] !h-[18px] rtl:rotate-180">arrow_forward</mat-icon>
              </ng-container>
            </button>
          </form>

          <div class="mt-6 pt-5 border-t border-surface-100 dark:border-surface-800 text-center text-sm text-surface-600 dark:text-surface-400">
            {{ 'AUTH.NO_ACCOUNT' | translate }}
            <a routerLink="/auth/register" class="text-[#0D9488] hover:text-[#0A4D68] dark:text-emerald-300 font-bold ms-1 transition-colors">
              {{ 'AUTH.SIGN_UP' | translate }}
            </a>
          </div>
        </div>
      </div>

      <p class="text-center text-xs text-surface-400 dark:text-surface-500 mt-5">{{ 'AUTH.LOGIN_FOOTER' | translate }}</p>
    </div>
  `
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private translate = inject(TranslateService);

  loading = signal(false);
  error = signal<string | null>(null);
  showPwd = signal(false);
  pendingApproval = signal(false);
  twoFactorEmail = signal<string | null>(null);
  twoFactorCode = '';

  form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]]
  }, { updateOn: 'change' });

  fieldError(name: string): string | null {
    const c = this.form.get(name);
    if (!c || !(c.dirty || c.touched) || c.valid) return null;
    if (c.errors?.['required']) return this.translate.instant('COMMON.FIELD_REQUIRED');
    if (c.errors?.['email']) return this.translate.instant('COMMON.INVALID_EMAIL');
    if (c.errors?.['minlength']) return this.translate.instant('COMMON.MIN_LENGTH', { min: c.errors['minlength'].requiredLength });
    return this.translate.instant('COMMON.INVALID_VALUE');
  }

  submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading.set(true);
    this.error.set(null);
    this.auth.login(this.form.getRawValue()).subscribe({
      next: (res) => {
        this.loading.set(false);
        if (res.success) {
          if (res.data?.requiresTwoFactor) {
            this.twoFactorEmail.set(res.data.twoFactorEmail || this.form.getRawValue().email);
            this.twoFactorCode = '';
            return;
          }
          const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
          if (returnUrl && returnUrl.startsWith('/') && !returnUrl.startsWith('//')) {
            this.router.navigateByUrl(returnUrl);
          } else {
            this.auth.redirectByRole();
          }
        } else {
          if (res.errors?.includes('ACCOUNT_PENDING_APPROVAL') || res.message?.includes('pending approval')) {
            this.pendingApproval.set(true);
          } else {
            this.error.set(res.message || this.translate.instant('AUTH.INVALID_CREDENTIALS'));
          }
        }
      },
      error: (err) => {
        this.loading.set(false);
        if (err.error?.errors?.includes('ACCOUNT_PENDING_APPROVAL') || err.error?.message?.includes('pending approval')) {
          this.pendingApproval.set(true);
        } else if (err.status === 429) this.error.set(this.translate.instant('AUTH.TOO_MANY_ATTEMPTS'));
        else if (err.error?.message) this.error.set(err.error.message);
        else if (err.status === 401) this.error.set(this.translate.instant('AUTH.INVALID_CREDENTIALS'));
        else this.error.set(this.translate.instant('COMMON.ERROR_OCCURRED'));
      }
    });
  }

  submitTwoFactor() {
    const email = this.twoFactorEmail();
    if (!email || !this.twoFactorCode.trim()) return;
    this.loading.set(true);
    this.error.set(null);
    this.auth.verifyTwoFactorLogin(email, this.twoFactorCode.trim()).subscribe({
      next: res => {
        this.loading.set(false);
        if (res.success) {
          this.auth.redirectByRole();
        } else {
          this.error.set(res.message || 'Invalid verification code.');
        }
      },
      error: err => {
        this.loading.set(false);
        this.error.set(err?.error?.message || 'Invalid or expired verification code.');
      }
    });
  }
}
