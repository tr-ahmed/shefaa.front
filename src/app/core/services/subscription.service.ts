import { Injectable, signal } from '@angular/core';

export type BillingCycle = 'monthly' | 'yearly';
export type ClinicPlanId = 'starter' | 'pro' | 'enterprise';
export type FacilityType = 'clinic' | 'hospital' | 'center' | 'lab';

export interface ClinicPlan {
  id: ClinicPlanId;
  nameKey: string;
  taglineKey: string;
  badgeKey?: string;
  popular?: boolean;
  monthlyPrice: number;
  yearlyMonthlyPrice: number;
  doctorsLimitKey: string;
  staffLimitKey: string;
  appointmentsLimitKey: string;
  featureKeys: string[];
  accentColor: string;
}

export interface SelectedClinicSubscription {
  planId: ClinicPlanId;
  billing: BillingCycle;
  facilityType?: FacilityType;
  selectedAt: string;
}

const STORAGE_KEY = 'shefaa_selected_clinic_plan';

export const CLINIC_PLANS: ClinicPlan[] = [
  {
    id: 'starter',
    nameKey: 'PLANS.STARTER_NAME',
    taglineKey: 'PLANS.STARTER_TAGLINE',
    monthlyPrice: 399,
    yearlyMonthlyPrice: 319,
    doctorsLimitKey: 'PLANS.LIMIT_DOCTORS_2',
    staffLimitKey: 'PLANS.LIMIT_STAFF_1',
    appointmentsLimitKey: 'PLANS.LIMIT_APPS_150',
    featureKeys: [
      'PLANS.FEAT_ONLINE_BOOKING',
      'PLANS.FEAT_BASIC_RECORDS',
      'PLANS.FEAT_NOTIFICATIONS',
      'PLANS.FEAT_AR_EN'
    ],
    accentColor: '#0A4D68'
  },
  {
    id: 'pro',
    nameKey: 'PLANS.PRO_NAME',
    taglineKey: 'PLANS.PRO_TAGLINE',
    badgeKey: 'PLANS.MOST_POPULAR',
    popular: true,
    monthlyPrice: 899,
    yearlyMonthlyPrice: 719,
    doctorsLimitKey: 'PLANS.LIMIT_DOCTORS_10',
    staffLimitKey: 'PLANS.LIMIT_STAFF_5',
    appointmentsLimitKey: 'PLANS.LIMIT_APPS_UNLIMITED',
    featureKeys: [
      'PLANS.FEAT_ONLINE_BOOKING',
      'PLANS.FEAT_FULL_RECORDS',
      'PLANS.FEAT_REPORTS_EXPORT',
      'PLANS.FEAT_PRIORITY_LISTING',
      'PLANS.FEAT_TIME_OFF'
    ],
    accentColor: '#0D9488'
  },
  {
    id: 'enterprise',
    nameKey: 'PLANS.ENTERPRISE_NAME',
    taglineKey: 'PLANS.ENTERPRISE_TAGLINE',
    monthlyPrice: 1799,
    yearlyMonthlyPrice: 1439,
    doctorsLimitKey: 'PLANS.LIMIT_DOCTORS_UNLIMITED',
    staffLimitKey: 'PLANS.LIMIT_STAFF_UNLIMITED',
    appointmentsLimitKey: 'PLANS.LIMIT_APPS_UNLIMITED',
    featureKeys: [
      'PLANS.FEAT_MULTI_BRANCH',
      'PLANS.FEAT_FULL_RECORDS',
      'PLANS.FEAT_REPORTS_EXPORT',
      'PLANS.FEAT_DEDICATED_SUPPORT',
      'PLANS.FEAT_CUSTOM_BRANDING'
    ],
    accentColor: '#1E40AF'
  }
];

@Injectable({ providedIn: 'root' })
export class SubscriptionService {
  readonly plans = CLINIC_PLANS;
  selected = signal<SelectedClinicSubscription | null>(this.load());

  getPlan(id: string | null | undefined): ClinicPlan {
    return this.plans.find(p => p.id === id) ?? this.plans[1];
  }

  priceFor(plan: ClinicPlan, billing: BillingCycle): number {
    return billing === 'yearly' ? plan.yearlyMonthlyPrice : plan.monthlyPrice;
  }

  saveSelection(planId: ClinicPlanId, billing: BillingCycle, facilityType: FacilityType = 'clinic') {
    const record: SelectedClinicSubscription = {
      planId,
      billing,
      facilityType,
      selectedAt: new Date().toISOString()
    };
    this.selected.set(record);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
    } catch {}
  }

  private load(): SelectedClinicSubscription | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }
}
