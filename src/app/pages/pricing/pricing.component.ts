import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { TranslateModule } from '@ngx-translate/core';
import { BillingCycle, ClinicPlan, SubscriptionService } from '../../core/services/subscription.service';

@Component({
  selector: 'app-pricing',
  standalone: true,
  imports: [CommonModule, MatIconModule, TranslateModule],
  template: `
    <!-- Branded Hero Header -->
    <section class="bg-gradient-to-br from-[#065F46] via-[#047857] to-[#009A66] text-white py-12 sm:py-16 px-4">
      <div class="max-w-4xl mx-auto text-center space-y-4">
        <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 border border-white/25 text-xs sm:text-sm font-bold">
          <mat-icon class="!text-base !w-4 !h-4 text-emerald-200">workspace_premium</mat-icon>
          <span>{{ 'PLANS.PAGE_BADGE' | translate }}</span>
        </div>
        <h1 class="text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight">
          {{ 'PLANS.PAGE_TITLE' | translate }}
        </h1>
        <p class="text-sm sm:text-base lg:text-lg text-teal-50/90 max-w-2xl mx-auto leading-relaxed">
          {{ 'PLANS.PAGE_SUBTITLE' | translate }}
        </p>

        <!-- Monthly / Yearly Switch -->
        <div class="pt-4 flex justify-center">
          <div class="inline-flex items-center p-1.5 rounded-2xl bg-black/20 backdrop-blur-md border border-white/20">
            <button type="button"
                    (click)="billing.set('monthly')"
                    class="px-5 py-2 rounded-xl text-sm font-bold transition-all"
                    [ngClass]="billing() === 'monthly' ? 'bg-white text-[#065F46] shadow-md' : 'text-white/85 hover:text-white'">
              {{ 'PLANS.MONTHLY' | translate }}
            </button>
            <button type="button"
                    (click)="billing.set('yearly')"
                    class="px-5 py-2 rounded-xl text-sm font-bold transition-all flex items-center gap-2"
                    [ngClass]="billing() === 'yearly' ? 'bg-white text-[#065F46] shadow-md' : 'text-white/85 hover:text-white'">
              <span>{{ 'PLANS.YEARLY' | translate }}</span>
              <span class="px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-400 text-[#062433]">
                {{ 'PLANS.SAVE_20' | translate }}
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>

    <!-- Plans Grid -->
    <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 sm:-mt-8 pb-16 space-y-12">
      <div class="grid md:grid-cols-3 gap-6 items-stretch">
        <div *ngFor="let plan of sub.plans"
             class="relative rounded-3xl bg-white dark:bg-surface-900 border-2 p-6 sm:p-7 flex flex-col justify-between transition-all shadow-soft-lg hover:shadow-soft-xl"
             [ngClass]="plan.popular
               ? 'border-[#009A66] ring-4 ring-[#009A66]/10 md:-translate-y-2'
               : 'border-surface-200/80 dark:border-surface-800'">

          <!-- Popular Ribbon -->
          <div *ngIf="plan.popular && plan.badgeKey"
               class="absolute -top-3.5 start-1/2 -translate-x-1/2 rtl:translate-x-1/2 px-4 py-1 rounded-full bg-gradient-to-r from-[#065F46] to-[#009A66] text-white text-xs font-extrabold shadow-md whitespace-nowrap">
            {{ plan.badgeKey | translate }}
          </div>

          <div>
            <!-- Plan Name & Tagline -->
            <div class="mb-5">
              <h2 class="text-xl font-extrabold text-surface-900 dark:text-white">{{ plan.nameKey | translate }}</h2>
              <p class="text-xs sm:text-sm text-surface-500 dark:text-surface-400 mt-1">{{ plan.taglineKey | translate }}</p>
            </div>

            <!-- Price -->
            <div class="pb-5 mb-5 border-b border-surface-100 dark:border-surface-800">
              <div class="flex items-baseline gap-1.5">
                <span class="text-3xl sm:text-4xl font-extrabold text-[#065F46] dark:text-emerald-300">
                  {{ sub.priceFor(plan, billing()) | number }}
                </span>
                <span class="text-xs sm:text-sm font-semibold text-surface-500 dark:text-surface-400">
                  {{ 'PLANS.PER_MONTH' | translate }}
                </span>
              </div>
              <div *ngIf="billing() === 'yearly'" class="text-xs text-emerald-600 dark:text-emerald-400 font-semibold mt-1">
                {{ 'PLANS.BILLED_YEARLY_HINT' | translate }}
              </div>
            </div>

            <!-- Key Capacity Pills -->
            <div class="space-y-2 mb-5">
              <div class="flex items-center gap-2 text-xs sm:text-sm font-bold text-surface-800 dark:text-surface-100 bg-surface-50 dark:bg-surface-800/70 px-3 py-2 rounded-xl">
                <mat-icon class="!text-lg !w-[18px] !h-[18px] text-[#009A66]">medical_services</mat-icon>
                <span>{{ plan.doctorsLimitKey | translate }}</span>
              </div>
              <div class="flex items-center gap-2 text-xs sm:text-sm font-bold text-surface-800 dark:text-surface-100 bg-surface-50 dark:bg-surface-800/70 px-3 py-2 rounded-xl">
                <mat-icon class="!text-lg !w-[18px] !h-[18px] text-[#065F46] dark:text-emerald-300">group</mat-icon>
                <span>{{ plan.staffLimitKey | translate }}</span>
              </div>
              <div class="flex items-center gap-2 text-xs sm:text-sm font-bold text-surface-800 dark:text-surface-100 bg-surface-50 dark:bg-surface-800/70 px-3 py-2 rounded-xl">
                <mat-icon class="!text-lg !w-[18px] !h-[18px] text-amber-500">event_available</mat-icon>
                <span>{{ plan.appointmentsLimitKey | translate }}</span>
              </div>
            </div>

            <!-- Features Checklist -->
            <ul class="space-y-2.5 mb-7">
              <li *ngFor="let feat of plan.featureKeys" class="flex items-start gap-2 text-xs sm:text-sm text-surface-600 dark:text-surface-300">
                <mat-icon class="!text-base !w-4 !h-4 text-emerald-500 mt-0.5 shrink-0">check_circle</mat-icon>
                <span>{{ feat | translate }}</span>
              </li>
            </ul>
          </div>

          <!-- Choose Plan CTA -->
          <div class="space-y-2">
            <button type="button"
                    (click)="choosePlan(plan)"
                    class="w-full py-3.5 px-5 rounded-xl font-extrabold text-sm sm:text-base transition-all flex items-center justify-center gap-2 active:scale-[0.98]"
                    [ngClass]="plan.popular
                      ? 'bg-gradient-to-r from-[#009A66] to-[#047857] hover:from-[#047857] hover:to-[#08545C] text-white shadow-lg shadow-[#009A66]/25'
                      : 'bg-surface-100 hover:bg-[#065F46] text-[#065F46] hover:text-white dark:bg-surface-800 dark:text-emerald-300 dark:hover:bg-[#009A66] dark:hover:text-white'">
              <span>{{ 'PLANS.CHOOSE_PLAN' | translate }}</span>
              <mat-icon class="!text-lg !w-[18px] !h-[18px] rtl:rotate-180">arrow_forward</mat-icon>
            </button>
            <p class="text-[11px] text-center text-surface-400 dark:text-surface-500">
              {{ 'PLANS.FREE_TRIAL_BADGE' | translate }}
            </p>
          </div>
        </div>
      </div>

      <!-- FAQ Section -->
      <div class="bg-white dark:bg-surface-900 rounded-3xl border border-surface-200/70 dark:border-surface-800 shadow-soft p-6 sm:p-8">
        <h2 class="text-xl sm:text-2xl font-extrabold text-surface-900 dark:text-white mb-6 text-center">
          {{ 'PLANS.FAQ_TITLE' | translate }}
        </h2>
        <div class="grid md:grid-cols-3 gap-5">
          <div class="rounded-2xl bg-surface-50 dark:bg-surface-800/60 p-5 border border-surface-100 dark:border-surface-700/60">
            <h3 class="font-bold text-sm sm:text-base text-[#065F46] dark:text-emerald-300 mb-2">{{ 'PLANS.FAQ_1_Q' | translate }}</h3>
            <p class="text-xs sm:text-sm text-surface-600 dark:text-surface-300 leading-relaxed">{{ 'PLANS.FAQ_1_A' | translate }}</p>
          </div>
          <div class="rounded-2xl bg-surface-50 dark:bg-surface-800/60 p-5 border border-surface-100 dark:border-surface-700/60">
            <h3 class="font-bold text-sm sm:text-base text-[#065F46] dark:text-emerald-300 mb-2">{{ 'PLANS.FAQ_2_Q' | translate }}</h3>
            <p class="text-xs sm:text-sm text-surface-600 dark:text-surface-300 leading-relaxed">{{ 'PLANS.FAQ_2_A' | translate }}</p>
          </div>
          <div class="rounded-2xl bg-surface-50 dark:bg-surface-800/60 p-5 border border-surface-100 dark:border-surface-700/60">
            <h3 class="font-bold text-sm sm:text-base text-[#065F46] dark:text-emerald-300 mb-2">{{ 'PLANS.FAQ_3_Q' | translate }}</h3>
            <p class="text-xs sm:text-sm text-surface-600 dark:text-surface-300 leading-relaxed">{{ 'PLANS.FAQ_3_A' | translate }}</p>
          </div>
        </div>
      </div>
    </section>
  `
})
export class PricingComponent {
  sub = inject(SubscriptionService);
  private router = inject(Router);

  billing = signal<BillingCycle>('yearly');

  choosePlan(plan: ClinicPlan) {
    this.sub.saveSelection(plan.id, this.billing());
    this.router.navigate(['/auth/register'], {
      queryParams: {
        role: 'ClinicAdmin',
        plan: plan.id,
        billing: this.billing()
      }
    });
  }
}
