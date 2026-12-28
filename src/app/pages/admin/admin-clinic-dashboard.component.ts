import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { FormsModule } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { DataService } from '../../core/services/data.service';
import { ExcelExportService, SheetData } from '../../core/services/excel-export.service';
import {
  ClinicReportDto, ClinicSummaryDto, DoctorPerformanceDto,
  AppointmentTrendDto, DayOfWeekStatsDto, PeakHourDto, StatusCountDto
} from '../../core/models';

@Component({
  selector: 'app-admin-clinic-dashboard',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatButtonModule, MatSelectModule, FormsModule, TranslateModule],
  template: `
    <!-- ══════════════ 1. Airy Editorial Facility Header ══════════════ -->
    <header class="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 pt-1 animate-fade-in">
      <div>
        <div class="flex items-center gap-2 text-xs font-semibold text-surface-500 dark:text-surface-400 mb-1">
          <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#eef9fa] dark:bg-[#0B1F2E]/60 text-[#0A4D68] dark:text-emerald-300 font-bold text-[11px]">
            <span class="w-1.5 h-1.5 rounded-full bg-[#0D9488]"></span>
            {{ 'ROLES.ClinicAdmin' | translate }}
          </span>
          <span class="text-surface-300 dark:text-surface-600">•</span>
          <span>{{ today() }}</span>
        </div>
        <h1 class="text-2xl sm:text-3xl font-black text-surface-900 dark:text-white tracking-tight">
          {{ report()?.summary?.clinicName || ('ADMIN.MY_CLINIC' | translate) }}
        </h1>
      </div>

      <div class="grid grid-cols-2 sm:flex items-center gap-2.5">
        <select [(ngModel)]="selectedMonths" (change)="reload()"
                class="w-full sm:w-auto px-4 py-2.5 rounded-full bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-700 text-surface-700 dark:text-surface-200 text-xs sm:text-sm font-bold focus:outline-none focus:border-[#0D9488] cursor-pointer shadow-sm">
          <option [value]="3">{{ 'ADMIN.LAST_3_MONTHS' | translate }}</option>
          <option [value]="6">{{ 'ADMIN.LAST_6_MONTHS' | translate }}</option>
          <option [value]="12">{{ 'ADMIN.LAST_12_MONTHS' | translate }}</option>
          <option [value]="24">{{ 'ADMIN.LAST_24_MONTHS' | translate }}</option>
        </select>
        <button (click)="exportExcel()" [disabled]="!report()"
                class="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#0A4D68] to-[#0D9488] hover:from-[#083C52] hover:to-[#0F766E] text-white font-bold text-xs sm:text-sm shadow-[0_8px_20px_-6px_rgba(13,148,136,0.45)] disabled:opacity-50 transition-all">
          <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">download</mat-icon>
          <span class="truncate">{{ 'ADMIN.EXPORT_EXCEL' | translate }}</span>
        </button>
      </div>
    </header>

    <!-- ══════════════ 2. Hero Bento Row: Facility Revenue Spotlight + 2x2 Metrics ══════════════ -->
    <section class="grid lg:grid-cols-12 gap-5 mb-6 animate-fade-in">

      <!-- Revenue & Rates Spotlight (5 cols) -->
      <div class="lg:col-span-5 bento-dark flex flex-col justify-between gap-5">
        <div class="pointer-events-none absolute -top-20 -end-16 w-64 h-64 rounded-full bg-[#0D9488]/15 dark:bg-[#0D9488]/30 blur-3xl"></div>
        <div class="pointer-events-none absolute -bottom-20 -start-12 w-56 h-56 rounded-full bg-cyan-400/15 blur-3xl"></div>

        <div class="relative z-10">
          <div class="text-[11px] font-bold uppercase tracking-wider text-[#0D9488] dark:text-emerald-200/85">{{ 'ADMIN.REVENUE_MONTH' | translate }}</div>
          <div class="text-3xl sm:text-4xl font-black text-[#0B1F2E] dark:text-white tracking-tight mt-1.5 tabular-nums">
            {{ cs()?.revenueThisMonth ?? 0 | number:'1.0-0' }}
            <span class="text-sm font-semibold text-[#0A4D68] dark:text-emerald-200/80">{{ 'COMMON.CURRENCY' | translate }}</span>
          </div>
          <div class="inline-flex items-center gap-1 mt-2 px-2.5 py-0.5 rounded-full text-xs font-bold"
               [ngClass]="(cs()?.revenueGrowthPercent ?? 0) >= 0 ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-400/20 dark:text-emerald-200' : 'bg-red-100 text-red-700 dark:bg-red-400/20 dark:text-red-200'">
            <mat-icon class="!text-[14px] !w-3.5 !h-3.5">{{ (cs()?.revenueGrowthPercent ?? 0) >= 0 ? 'trending_up' : 'trending_down' }}</mat-icon>
            <span>{{ cs()?.revenueGrowthPercent ?? 0 }}% {{ 'ADMIN.VS_LAST_MONTH' | translate }}</span>
          </div>
        </div>

        <div class="relative z-10 space-y-3 pt-4 border-t border-[#0D9488]/15 dark:border-white/15">
          <div>
            <div class="flex justify-between text-xs mb-1">
              <span class="text-surface-600 dark:text-white/75 font-semibold">{{ 'ADMIN.COMPLETION_RATE' | translate }}</span>
              <span class="font-extrabold text-[#0D9488] dark:text-emerald-300 tabular-nums">{{ cs()?.completionRate ?? 0 }}%</span>
            </div>
            <div class="h-2 bg-surface-200/80 dark:bg-white/10 rounded-full overflow-hidden">
              <div class="h-full bg-gradient-to-r from-[#0A4D68] to-[#14B8A6] rounded-full transition-all duration-500" [style.width.%]="cs()?.completionRate ?? 0"></div>
            </div>
          </div>
          <div>
            <div class="flex justify-between text-xs mb-1">
              <span class="text-surface-600 dark:text-white/75 font-semibold">{{ 'ADMIN.NOSHOW_RATE' | translate }}</span>
              <span class="font-extrabold text-rose-600 dark:text-rose-300 tabular-nums">{{ cs()?.noShowRate ?? 0 }}%</span>
            </div>
            <div class="h-2 bg-surface-200/80 dark:bg-white/10 rounded-full overflow-hidden">
              <div class="h-full bg-rose-500 rounded-full transition-all duration-500" [style.width.%]="cs()?.noShowRate ?? 0"></div>
            </div>
          </div>
        </div>
      </div>

      <!-- 2x2 Facility Metrics Bento Grid (7 cols) -->
      <div class="lg:col-span-7 grid grid-cols-2 gap-3.5 sm:gap-4">
        <div class="kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">{{ 'ADMIN.TODAY' | translate }}</span>
            <div class="kpi-icon-brand"><mat-icon class="!text-[20px]">wb_sunny</mat-icon></div>
          </div>
          <div class="kpi-value">{{ cs()?.appointmentsToday ?? 0 }}</div>
          <div class="kpi-meta">{{ 'NAV.APPOINTMENTS' | translate }}</div>
        </div>

        <div class="kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">{{ 'ADMIN.THIS_WEEK' | translate }}</span>
            <div class="kpi-icon-teal"><mat-icon class="!text-[20px]">date_range</mat-icon></div>
          </div>
          <div class="kpi-value">{{ cs()?.appointmentsThisWeek ?? 0 }}</div>
          <div class="kpi-meta">{{ cs()?.totalAppointments ?? 0 }} {{ 'ADMIN.TOTAL_APPTS_LOWER' | translate }}</div>
        </div>

        <div class="kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">{{ 'ADMIN.TOTAL_PATIENTS' | translate }}</span>
            <div class="kpi-icon-emerald"><mat-icon class="!text-[20px]">people</mat-icon></div>
          </div>
          <div class="kpi-value">{{ cs()?.totalPatients ?? 0 }}</div>
          <div class="kpi-meta text-[#0D9488] dark:text-emerald-400">+{{ cs()?.newPatientsThisMonth ?? 0 }} {{ 'ADMIN.THIS_MONTH_LOWER' | translate }}</div>
        </div>

        <div class="kpi-card">
          <div class="kpi-top">
            <span class="kpi-label">{{ 'ADMIN.TOTAL_DOCTORS' | translate }}</span>
            <div class="kpi-icon-amber"><mat-icon class="!text-[20px]">medical_information</mat-icon></div>
          </div>
          <div class="kpi-value">{{ cs()?.totalDoctors ?? 0 }}</div>
          <div class="kpi-meta">{{ cs()?.totalAppointments ?? 0 }} {{ 'ADMIN.TOTAL_APPTS_LOWER' | translate }}</div>
        </div>
      </div>
    </section>

    <!-- ═══════════════ Row: Doctor Performance + Status Breakdown ═══════════════ -->
    <div class="grid lg:grid-cols-3 gap-6 mb-6">
      <!-- Doctor Performance -->
      <div class="lg:col-span-2 card p-4 sm:p-6">
        <h3 class="font-bold text-base sm:text-lg text-slate-900 dark:text-white mb-4 sm:mb-5">{{ 'ADMIN.DOCTOR_PERFORMANCE' | translate }}</h3>
        <div *ngIf="report()?.doctorPerformance?.length === 0" class="empty-state">{{ 'ADMIN.NO_DOCTOR_DATA' | translate }}</div>

        <!-- Mobile Doctor Performance Cards -->
        <div *ngIf="report()?.doctorPerformance?.length" class="md:hidden space-y-3">
          <div *ngFor="let d of report()!.doctorPerformance" class="rounded-2xl border border-surface-200/80 dark:border-surface-800 bg-surface-50/60 dark:bg-surface-800/40 p-3.5 space-y-2.5">
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <div class="font-bold text-sm text-surface-900 dark:text-white truncate">{{ d.doctorName }}</div>
                <div class="text-[11px] text-surface-500 truncate">{{ d.specialtyName }}</div>
              </div>
              <span class="inline-block px-2.5 py-0.5 rounded-lg text-xs font-bold shrink-0"
                    [class]="d.completionRate >= 80 ? 'badge-success' : d.completionRate >= 50 ? 'badge-warning' : 'badge-danger'">
                {{ d.completionRate }}%
              </span>
            </div>
            <div class="grid grid-cols-3 gap-2 text-center pt-2 border-t border-surface-200/60 dark:border-surface-700/60">
              <div>
                <div class="text-[10px] text-surface-400">{{ 'ADMIN.TOTAL' | translate }}</div>
                <div class="text-sm font-extrabold text-surface-900 dark:text-white">{{ d.totalAppointments }}</div>
              </div>
              <div>
                <div class="text-[10px] text-surface-400">{{ 'ADMIN.COMPLETED' | translate }}</div>
                <div class="text-sm font-extrabold text-emerald-600 dark:text-emerald-400">{{ d.completedAppointments }}</div>
              </div>
              <div>
                <div class="text-[10px] text-surface-400">{{ 'ADMIN.REVENUE' | translate }}</div>
                <div class="text-sm font-extrabold text-[#0A4D68] dark:text-emerald-300">{{ d.revenue | number:'1.0-0' }}</div>
              </div>
            </div>
          </div>
        </div>

        <!-- Desktop Table -->
        <div *ngIf="report()?.doctorPerformance?.length" class="hidden md:block overflow-x-auto">
          <table class="w-full text-sm">
            <thead>
              <tr class="text-start text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider border-b border-slate-200 dark:border-slate-700">
                <th class="pb-3 pe-4 font-semibold">{{ 'ADMIN.DOCTOR' | translate }}</th>
                <th class="pb-3 pe-4 text-center font-semibold">{{ 'ADMIN.TOTAL' | translate }}</th>
                <th class="pb-3 pe-4 text-center font-semibold">{{ 'ADMIN.COMPLETED' | translate }}</th>
                <th class="pb-3 pe-4 text-center font-semibold">{{ 'ADMIN.CANCELLED' | translate }}</th>
                <th class="pb-3 pe-4 text-center font-semibold">{{ 'ADMIN.RATE' | translate }}</th>
                <th class="pb-3 pe-4 text-end font-semibold">{{ 'ADMIN.REVENUE' | translate }}</th>
                <th class="pb-3 text-end font-semibold">{{ 'ADMIN.RATING' | translate }}</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let d of report()!.doctorPerformance" class="border-b border-slate-50 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                <td class="py-3 pe-4">
                  <div class="font-semibold text-slate-900 dark:text-white">{{ d.doctorName }}</div>
                  <div class="text-xs text-slate-400 dark:text-slate-500">{{ d.specialtyName }}</div>
                </td>
                <td class="py-3 pe-4 text-center font-medium text-slate-700 dark:text-slate-200">{{ d.totalAppointments }}</td>
                <td class="py-3 pe-4 text-center">
                  <span class="badge-success">{{ d.completedAppointments }}</span>
                </td>
                <td class="py-3 pe-4 text-center">
                  <span class="badge-danger">{{ d.cancelledAppointments }}</span>
                </td>
                <td class="py-3 pe-4 text-center">
                  <span class="inline-block px-2.5 py-0.5 rounded-lg text-xs font-bold"
                        [class]="d.completionRate >= 80 ? 'badge-success' : d.completionRate >= 50 ? 'badge-warning' : 'badge-danger'">
                    {{ d.completionRate }}%
                  </span>
                </td>
                <td class="py-3 pe-4 text-end font-semibold text-slate-700 dark:text-slate-200">{{ d.revenue | number:'1.0-0' }} <span class="text-xs text-slate-400">{{ 'COMMON.CURRENCY' | translate }}</span></td>
                <td class="py-3 text-end">
                  <span class="flex items-center gap-0.5 justify-end text-xs text-amber-500">
                    <mat-icon class="text-[12px]">star</mat-icon>
                    {{ d.rating ?? '—' }}
                    <span class="text-slate-400 dark:text-slate-500">({{ d.totalReviews }})</span>
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Status Breakdown -->
      <div class="card p-6">
        <h3 class="font-semibold text-lg text-slate-900 dark:text-white mb-5">{{ 'ADMIN.BY_STATUS' | translate }}</h3>
        <div class="space-y-4">
          <div *ngFor="let st of statusDisplay()">
            <div class="flex items-center justify-between mb-1.5">
              <div class="flex items-center gap-2.5">
                <span class="w-3 h-3 rounded-full shadow-sm" [style.background]="st.color"></span>
                <span class="text-sm font-medium text-slate-700 dark:text-slate-200">{{ st.label }}</span>
              </div>
              <span class="text-sm font-bold text-slate-900 dark:text-white">{{ st.count }}</span>
            </div>
            <div class="h-2.5 bg-slate-100 dark:bg-slate-700/50 rounded-full overflow-hidden">
              <div class="h-full rounded-full transition-all duration-500" [style.width.%]="st.pct" [style.background]="st.color"></div>
            </div>
            <div class="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5 text-end">{{ st.pct }}%</div>
          </div>
        </div>
      </div>
    </div>

    <!-- ═══════════════ Row: Appointment Trends + Revenue ═══════════════ -->
    <div class="grid lg:grid-cols-2 gap-6 mb-6">
      <!-- Appointment Trends -->
      <div class="card p-6">
        <h3 class="font-semibold text-lg text-slate-900 dark:text-white mb-5">{{ 'ADMIN.APPT_TRENDS' | translate }}</h3>
        <div *ngIf="report()?.appointmentTrends?.length === 0" class="empty-state">{{ 'COMMON.NO_DATA' | translate }}</div>
        <div *ngIf="report()?.appointmentTrends?.length" class="space-y-4">
          <div *ngFor="let t of report()!.appointmentTrends">
            <div class="flex items-center justify-between text-xs mb-1.5">
              <span class="text-slate-700 dark:text-slate-200 font-medium">{{ t.label }}</span>
              <span class="text-slate-400 dark:text-slate-500">{{ t.total }} {{ 'ADMIN.TOTAL_LOWER' | translate }}</span>
            </div>
            <div class="flex h-6 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-700/50 gap-px">
              <div class="bg-emerald-500 transition-all duration-300" [style.width.%]="t.total > 0 ? (t.completed / maxTrend() * 100) : 0"></div>
              <div class="bg-blue-400 transition-all duration-300" [style.width.%]="t.total > 0 ? ((t.total - t.completed - t.cancelled - t.noShow) / maxTrend() * 100) : 0"></div>
              <div class="bg-red-400 transition-all duration-300" [style.width.%]="t.total > 0 ? (t.cancelled / maxTrend() * 100) : 0"></div>
              <div class="bg-orange-400 transition-all duration-300" [style.width.%]="t.total > 0 ? (t.noShow / maxTrend() * 100) : 0"></div>
            </div>
            <div class="flex gap-4 mt-1.5 text-[11px] text-slate-400 dark:text-slate-500">
              <span class="text-emerald-600 dark:text-emerald-400 flex items-center gap-0.5"><span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>{{ t.completed }}</span>
              <span class="text-red-500 dark:text-red-400 flex items-center gap-0.5"><span class="w-1.5 h-1.5 rounded-full bg-red-400"></span>{{ t.cancelled }}</span>
              <span class="text-orange-500 dark:text-orange-400 flex items-center gap-0.5"><span class="w-1.5 h-1.5 rounded-full bg-orange-400"></span>{{ t.noShow }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Revenue -->
      <div class="card p-6">
        <h3 class="font-semibold text-lg text-slate-900 dark:text-white mb-5">{{ 'ADMIN.MONTHLY_REVENUE' | translate }}</h3>
        <div *ngIf="report()?.revenueByMonth?.length === 0" class="empty-state">{{ 'COMMON.NO_DATA' | translate }}</div>
        <div *ngIf="report()?.revenueByMonth?.length" class="space-y-3">
          <div *ngFor="let r of report()!.revenueByMonth" class="flex items-center gap-3">
            <div class="w-20 text-xs text-slate-500 dark:text-slate-400 font-semibold">{{ r.label }}</div>
            <div class="flex-1 h-4 bg-slate-100 dark:bg-slate-700/50 rounded-full overflow-hidden">
              <div class="h-full bg-gradient-to-r from-primary-500 to-accent-500 rounded-full transition-all duration-500" [style.width.%]="(r.revenue / maxRevenue() * 100) || 0"></div>
            </div>
            <div class="text-xs font-bold w-28 text-end text-slate-700 dark:text-slate-200">{{ r.revenue | number:'1.0-0' }} <span class="text-slate-400">{{ 'COMMON.CURRENCY' | translate }}</span></div>
          </div>
        </div>
      </div>
    </div>

    <!-- ═══════════════ Row: Day of Week + Peak Hours ═══════════════ -->
    <div class="grid lg:grid-cols-2 gap-6 mb-6">
      <div class="card p-6">
        <h3 class="font-semibold text-lg text-slate-900 dark:text-white mb-5">{{ 'ADMIN.APPTS_BY_DAY' | translate }}</h3>
        <div *ngIf="report()?.dayOfWeekStats?.length === 0" class="empty-state">{{ 'COMMON.NO_DATA' | translate }}</div>
        <div *ngIf="report()?.dayOfWeekStats?.length" class="space-y-3">
          <div *ngFor="let d of report()!.dayOfWeekStats" class="flex items-center gap-3">
            <div class="w-16 text-xs text-slate-600 dark:text-slate-300 font-semibold">{{ d.dayName | slice:0:3 }}</div>
            <div class="flex-1 h-5 bg-slate-100 dark:bg-slate-700/50 rounded-full overflow-hidden">
              <div class="h-full bg-gradient-to-r from-primary-500 to-emerald-500 rounded-full transition-all duration-500" [style.width.%]="(d.count / maxDay() * 100) || 0"></div>
            </div>
            <span class="text-xs font-bold w-8 text-end text-slate-700 dark:text-slate-200">{{ d.count }}</span>
          </div>
        </div>
      </div>

      <div class="card p-6">
        <h3 class="font-semibold text-lg text-slate-900 dark:text-white mb-5">{{ 'ADMIN.PEAK_HOURS' | translate }}</h3>
        <div *ngIf="report()?.peakHours?.length === 0" class="empty-state">{{ 'COMMON.NO_DATA' | translate }}</div>
        <div *ngIf="report()?.peakHours?.length" class="grid grid-cols-4 gap-2">
          <div *ngFor="let h of report()!.peakHours"
               class="text-center p-2.5 rounded-xl text-[11px] font-semibold transition-all duration-200"
               [class]="peakHourBg(h)">
            <div>{{ h.hour }}:00</div>
            <div class="text-[9px] opacity-70 mt-0.5">{{ h.count }}</div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class AdminClinicDashboardComponent implements OnInit {
  private data = inject(DataService);
  private excel = inject(ExcelExportService);
  private translate = inject(TranslateService);

  report = signal<ClinicReportDto | null>(null);
  cs = signal<ClinicSummaryDto | null>(null);
  selectedMonths = 6;

  ngOnInit() { this.reload(); }

  reload() {
    this.data.getClinicReport(undefined, this.selectedMonths).subscribe(r => {
      this.report.set(r);
      this.cs.set(r.summary);
    });
  }

  exportExcel() {
    const r = this.report();
    if (!r) return;
    const sheets: SheetData[] = [];

    sheets.push({
      name: this.t('ADMIN.EXPORT_SHEET_SUMMARY'),
      rows: [{
        [this.t('ADMIN.CLINIC')]: r.summary.clinicName,
        [this.t('ADMIN.TOTAL_DOCTORS')]: r.summary.totalDoctors,
        [this.t('ADMIN.TOTAL_PATIENTS')]: r.summary.totalPatients,
        [this.t('ADMIN.TOTAL_APPOINTMENTS')]: r.summary.totalAppointments,
        [this.t('ADMIN.TODAY')]: r.summary.appointmentsToday,
        [this.t('ADMIN.THIS_WEEK')]: r.summary.appointmentsThisWeek,
        [this.t('ADMIN.REVENUE_MONTH')]: r.summary.revenueThisMonth,
        [this.t('ADMIN.REVENUE_LAST_MONTH')]: r.summary.revenueLastMonth,
        [this.t('ADMIN.REVENUE_GROWTH') + ' (%)']: r.summary.revenueGrowthPercent,
        [this.t('ADMIN.NEW_PATIENTS_MONTH')]: r.summary.newPatientsThisMonth,
        [this.t('ADMIN.COMPLETION_RATE') + ' (%)']: r.summary.completionRate,
        [this.t('ADMIN.NO_SHOW_RATE') + ' (%)']: r.summary.noShowRate
      }]
    });

    if (r.doctorPerformance.length > 0) {
      sheets.push({
        name: this.t('ADMIN.DOCTOR_PERFORMANCE'),
        rows: r.doctorPerformance.map(d => ({
          [this.t('ADMIN.DOCTOR')]: d.doctorName,
          [this.t('ADMIN.SPECIALTY')]: d.specialtyName,
          [this.t('ADMIN.TOTAL')]: d.totalAppointments,
          [this.t('ADMIN.COMPLETION')]: d.completedAppointments,
          [this.t('ADMIN.CANCELLED')]: d.cancelledAppointments,
          [this.t('ADMIN.COMPLETION_RATE') + ' (%)']: d.completionRate,
          [this.t('ADMIN.REVENUE') + ' (' + this.t('COMMON.CURRENCY') + ')']: d.revenue,
          [this.t('ADMIN.RATING')]: d.rating,
          [this.t('ADMIN.REVIEWS')]: d.totalReviews
        }))
      });
    }

    if (r.appointmentTrends.length > 0) {
      sheets.push({
        name: this.t('ADMIN.APPOINTMENT_TRENDS'),
        rows: r.appointmentTrends.map(t => ({
          [this.t('COMMON.DATE')]: t.label,
          [this.t('ADMIN.TOTAL')]: t.total,
          [this.t('ADMIN.COMPLETION')]: t.completed,
          [this.t('ADMIN.CANCELLED')]: t.cancelled,
          [this.t('ADMIN.NO_SHOW')]: t.noShow
        }))
      });
    }

    if (r.revenueByMonth.length > 0) {
      sheets.push({
        name: this.t('ADMIN.MONTHLY_REVENUE'),
        rows: r.revenueByMonth.map(rv => ({
          [this.t('COMMON.DATE')]: rv.label,
          [this.t('ADMIN.REVENUE') + ' (' + this.t('COMMON.CURRENCY') + ')']: rv.revenue,
          [this.t('ADMIN.APPOINTMENTS_COUNT')]: rv.appointmentCount
        }))
      });
    }

    if (r.appointmentsByStatus.length > 0) {
      sheets.push({
        name: this.t('ADMIN.BY_STATUS'),
        rows: r.appointmentsByStatus.map(st => ({
          [this.t('ADMIN.STATUS')]: st.status,
          [this.t('ADMIN.COUNT')]: st.count
        }))
      });
    }

    if (r.dayOfWeekStats.length > 0) {
      sheets.push({
        name: this.t('ADMIN.DAY_OF_WEEK'),
        rows: r.dayOfWeekStats.map(dw => ({
          [this.t('ADMIN.DAY')]: dw.dayName,
          [this.t('ADMIN.APPOINTMENTS_COUNT')]: dw.count
        }))
      });
    }

    if (r.peakHours.length > 0) {
      sheets.push({
        name: this.t('ADMIN.PEAK_HOURS'),
        rows: r.peakHours.map(ph => ({
          [this.t('ADMIN.HOUR')]: ph.hour + ':00',
          [this.t('ADMIN.APPOINTMENTS_COUNT')]: ph.count
        }))
      });
    }

    const date = new Date().toISOString().slice(0, 10);
    const clinicName = r.summary.clinicName?.replace(/[^a-zA-Z0-9]/g, '_') || 'Clinic';
    this.excel.exportMultiSheet(`Shefaa_${clinicName}_${date}`, sheets);
  }

  private t(key: string): string { return this.translate.instant(key); }

  today() { return new Date().toLocaleDateString(this.translate.currentLang === 'ar' ? 'ar-EG' : 'en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }); }

  maxTrend() { return Math.max(1, ...(this.report()?.appointmentTrends?.map(t => t.total) ?? [1])); }
  maxRevenue() { return Math.max(1, ...(this.report()?.revenueByMonth?.map(r => r.revenue) ?? [1])); }
  maxDay() { return Math.max(1, ...(this.report()?.dayOfWeekStats?.map(d => d.count) ?? [1])); }

  peakHourBg(h: PeakHourDto) {
    const max = Math.max(1, ...(this.report()?.peakHours?.map(x => x.count) ?? [1]));
    const i = h.count / max;
    if (i > 0.75) return 'bg-primary-600 text-white shadow-md';
    if (i > 0.5) return 'bg-primary-300 text-primary-900 dark:bg-primary-700 dark:text-primary-100';
    if (i > 0.25) return 'bg-primary-100 text-primary-700 dark:bg-primary-900/40 dark:text-primary-300';
    return 'bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500';
  }

  statusDisplay() {
    const byStatus = this.report()?.appointmentsByStatus ?? [];
    const total = this.cs()?.totalAppointments ?? 1;
    const colors: Record<string, string> = {
      'Pending': '#f59e0b', 'Confirmed': '#3b82f6', 'CheckedIn': '#06b6d4',
      'InProgress': '#8b5cf6', 'Completed': '#10b981', 'Cancelled': '#ef4444',
      'NoShow': '#f97316', 'Rescheduled': '#6366f1'
    };
    return byStatus.map(st => ({
      label: this.translate.instant('STATUS.' + st.status), count: st.count,
      color: colors[st.status] ?? '#6b7280',
      pct: total > 0 ? Math.round(st.count / total * 100) : 0
    })).sort((a, b) => b.count - a.count);
  }
}
