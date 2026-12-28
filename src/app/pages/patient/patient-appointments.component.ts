import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { DataService } from '../../core/services/data.service';
import { LanguageService } from '../../core/services/language.service';
import { ToastService } from '../../core/services/toast.service';
import { AppointmentDto, PaymentMethod } from '../../core/models';
import { CancelAppointmentDialogComponent } from '../../shared/components/cancel-dialog.component';
import { RescheduleDialogComponent } from '../../shared/components/reschedule-dialog.component';
import { ReviewDialogComponent } from '../../shared/components/review-dialog.component';
import { AppointmentChatDialogComponent } from '../../shared/components/appointment-chat-dialog.component';

@Component({
  selector: 'app-patient-appointments',
  standalone: true,
  imports: [
    CommonModule, RouterLink, FormsModule, DecimalPipe,
    MatIconModule, MatButtonModule, MatDialogModule, MatTooltipModule,
    TranslateModule
  ],
  template: `
    <div class="space-y-6 pb-4 animate-fade-in">

      <!-- Editorial Header -->
      <header class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-1">
        <div>
          <div class="text-xs font-bold uppercase tracking-wider text-[#0D9488] dark:text-emerald-400 mb-1">
            {{ isAr() ? 'جدول زياراتك الطبية' : 'Your Medical Visits' }}
          </div>
          <h1 class="text-2xl sm:text-3xl font-black text-surface-900 dark:text-white tracking-tight">
            {{ 'APPOINTMENT.TITLE' | translate }}
          </h1>
          <p class="text-xs sm:text-sm text-surface-500 dark:text-surface-400 mt-1">
            {{ 'APPOINTMENT.SUBTITLE' | translate }}
          </p>
        </div>

        <a routerLink="/patient/book"
           class="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#0A4D68] hover:bg-[#083C52] text-white text-xs sm:text-sm font-bold shadow-[0_8px_20px_-6px_rgba(10,77,104,0.55)] active:scale-[0.98] transition-all">
          <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">add</mat-icon>
          <span>{{ 'APPOINTMENT.BOOK_TITLE' | translate }}</span>
        </a>
      </header>

      <!-- Search + Pill Filter Bar -->
      <div class="rounded-[22px] bg-white dark:bg-surface-900 border border-surface-200/80 dark:border-surface-800 p-3.5 sm:p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 shadow-[0_4px_20px_-8px_rgba(15,23,42,0.06)]">
        <div class="relative flex-1 lg:max-w-sm">
          <mat-icon class="absolute start-3 top-1/2 -translate-y-1/2 text-surface-400 !text-[18px] !w-[18px] !h-[18px]">search</mat-icon>
          <input type="search"
                 [ngModel]="search()"
                 (ngModelChange)="search.set($event)"
                 [placeholder]="isAr() ? 'ابحث باسم الطبيب، المنشأة الطبية، أو كود الحجز...' : 'Search doctor, facility, or code...'"
                 class="input ps-9 pe-8 !rounded-full">
          <button *ngIf="search()" type="button" (click)="search.set('')"
                  class="absolute end-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-surface-400 hover:text-surface-600">
            <mat-icon class="!text-[16px] !w-4 !h-4">close</mat-icon>
          </button>
        </div>

        <div class="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          <button *ngFor="let tab of tabs"
                  type="button"
                  (click)="filter.set(tab.id)"
                  class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all shrink-0"
                  [ngClass]="filter() === tab.id
                    ? 'bg-[#0B1F2E] text-white dark:bg-[#0D9488] shadow-sm'
                    : 'bg-surface-50 dark:bg-surface-800 text-surface-600 dark:text-surface-300 hover:bg-surface-100 dark:hover:bg-surface-700'">
            <span>{{ tab.labelKey | translate }}</span>
            <span class="px-1.5 py-0.5 rounded-full text-[10px] font-extrabold tabular-nums"
                  [ngClass]="filter() === tab.id
                    ? 'bg-white/20 text-white'
                    : 'bg-surface-200/80 dark:bg-surface-700 text-surface-600 dark:text-surface-300'">
              {{ tabCount(tab.id) }}
            </span>
          </button>
        </div>
      </div>

      <!-- Loading Grid Skeleton -->
      <div *ngIf="loading()" class="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div *ngFor="let i of [1,2,3,4]" class="rounded-[24px] bg-white dark:bg-surface-900 border border-surface-200/80 dark:border-surface-800 p-5 space-y-4">
          <div class="flex items-center gap-3.5">
            <div class="skeleton w-12 h-12 rounded-2xl"></div>
            <div class="flex-1 space-y-2">
              <div class="skeleton h-4 w-44 rounded-lg"></div>
              <div class="skeleton h-3 w-28 rounded-lg"></div>
            </div>
            <div class="skeleton h-6 w-20 rounded-full"></div>
          </div>
          <div class="skeleton h-16 w-full rounded-2xl"></div>
          <div class="flex gap-2">
            <div class="skeleton h-9 flex-1 rounded-xl"></div>
            <div class="skeleton h-9 w-24 rounded-xl"></div>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div *ngIf="!loading() && filteredAppointments().length === 0"
           class="rounded-[28px] bg-white dark:bg-surface-900 border border-surface-200/80 dark:border-surface-800 py-16 px-6 text-center">
        <div class="w-16 h-16 rounded-2xl bg-[#eef9fa] dark:bg-[#0B1F2E]/50 text-[#0D9488] mx-auto flex items-center justify-center mb-4">
          <mat-icon class="!text-4xl !w-9 !h-9">event_note</mat-icon>
        </div>
        <h3 class="text-base font-extrabold text-surface-900 dark:text-white mb-1">{{ 'PATIENT.NO_UPCOMING' | translate }}</h3>
        <p class="text-xs text-surface-500 mb-5">
          {{ filter() || search() ? (isAr() ? 'لا توجد مواعيد مطابقة للبحث أو الفلتر الحالي' : 'No appointments match your current filter') : (isAr() ? 'احجز موعدك الأول مع نخبة الأطباء بسهولة' : 'Book your first visit with top doctors') }}
        </p>
        <div class="flex items-center justify-center gap-2.5">
          <button *ngIf="filter() || search()" type="button" (click)="filter.set(''); search.set('')" class="btn-secondary btn-sm rounded-full">
            {{ 'COMMON.ALL' | translate }}
          </button>
          <a routerLink="/patient/book" class="btn-primary btn-sm rounded-full">
            <mat-icon class="!text-[16px]">add</mat-icon>
            <span>{{ 'PATIENT.BOOK_NOW' | translate }}</span>
          </a>
        </div>
      </div>

      <!-- Modern 2-Column Appointment Ticket Grid -->
      <div *ngIf="!loading() && filteredAppointments().length > 0"
           class="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <article *ngFor="let a of filteredAppointments(); let i = index"
                 class="rounded-[24px] bg-white dark:bg-surface-900 border border-surface-200/80 dark:border-surface-800 shadow-[0_6px_24px_-10px_rgba(15,23,42,0.08)] hover:shadow-[0_16px_36px_-12px_rgba(10,77,104,0.16)] hover:border-[#0D9488]/40 transition-all overflow-hidden flex flex-col animate-slide-up"
                 [style.animation-delay]="(i * 30) + 'ms'">
          <!-- Status Top Bar -->
          <div class="h-1.5 w-full" [ngClass]="statusBar(a.status)"></div>

          <div class="p-5 flex-1 flex flex-col">
            <!-- Header: Doctor + Status -->
            <div class="flex items-start justify-between gap-3 mb-4">
              <div class="flex items-center gap-3.5 min-w-0">
                <div class="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#0A4D68] to-[#0D9488] text-white flex items-center justify-center font-extrabold text-sm shadow-sm shrink-0">
                  {{ initials(a.doctorName) }}
                </div>
                <div class="min-w-0">
                  <h3 class="font-extrabold text-base text-surface-900 dark:text-white truncate leading-snug">
                    {{ a.doctorName }}
                  </h3>
                  <div class="text-xs text-[#0D9488] dark:text-emerald-400 font-semibold truncate mt-0.5">
                    {{ a.doctorSpecialty }}
                  </div>
                </div>
              </div>

              <div class="flex flex-col items-end gap-1 shrink-0">
                <span class="badge" [ngClass]="badge(a.status)">{{ ('STATUS.' + a.status) | translate }}</span>
                <span *ngIf="a.queueNumber" class="text-[11px] font-extrabold text-[#0A4D68] dark:text-emerald-300 font-mono">
                  {{ isAr() ? 'دورك' : 'Queue' }} #{{ a.queueNumber }}
                </span>
              </div>
            </div>

            <!-- Date / Time / Clinic Highlight Box -->
            <div class="rounded-2xl bg-surface-50/90 dark:bg-surface-800/60 border border-surface-100 dark:border-surface-700/70 p-3.5 mb-3.5 space-y-2.5">
              <div class="flex items-center justify-between gap-2">
                <div class="flex items-center gap-2 text-xs sm:text-sm font-bold text-surface-800 dark:text-surface-100">
                  <mat-icon class="!text-[18px] !w-[18px] !h-[18px] text-[#0D9488]">calendar_today</mat-icon>
                  <span>{{ formatFullDate(a.scheduledStart) }}</span>
                </div>
                <div class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-surface-900 border border-surface-200/80 dark:border-surface-700 text-xs font-extrabold text-[#0A4D68] dark:text-emerald-300 shrink-0">
                  <mat-icon class="!text-[14px] !w-3.5 !h-3.5">schedule</mat-icon>
                  <span>{{ formatTime(a.scheduledStart) }}</span>
                </div>
              </div>

              <div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-surface-200/60 dark:border-surface-700/60 text-xs">
                <span class="inline-flex items-center gap-1.5 text-surface-600 dark:text-surface-300 min-w-0">
                  <mat-icon class="!text-[16px] !w-4 !h-4 text-surface-400 shrink-0">local_hospital</mat-icon>
                  <span class="truncate font-medium">{{ a.clinicName }}</span>
                </span>
                <span *ngIf="a.consultationFee" class="font-extrabold text-surface-800 dark:text-surface-100">
                  {{ a.consultationFee | number:'1.0-0' }} {{ 'COMMON.CURRENCY' | translate }}
                </span>
              </div>
            </div>

            <!-- Meta Badges Row (Code, Payment, Telemedicine) -->
            <div class="flex flex-wrap items-center gap-1.5 mb-4">
              <code *ngIf="a.confirmationCode"
                    class="text-[11px] font-mono font-bold px-2.5 py-1 rounded-lg bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-300">
                {{ a.confirmationCode }}
              </code>
              <span *ngIf="a.isTelemedicine"
                    class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-indigo-50 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300">
                <mat-icon class="!text-[13px] !w-3.5 !h-3.5">videocam</mat-icon>
                {{ isAr() ? 'كشف أونلاين' : 'Telemedicine' }}
              </span>
              <span *ngIf="a.isPaid && a.paymentMethod"
                    class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                <mat-icon class="!text-[13px] !w-3.5 !h-3.5">verified</mat-icon>
                {{ ('APPOINTMENT.PAYMENT_METHOD_' + paymentKey(a.paymentMethod)) | translate }}
              </span>
              <span *ngIf="!a.isPaid && isOnlinePaymentMethod(a.paymentMethod)"
                    class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300">
                <mat-icon class="!text-[13px] !w-3.5 !h-3.5">hourglass_top</mat-icon>
                {{ ('APPOINTMENT.PAYMENT_METHOD_' + paymentKey(a.paymentMethod)) | translate }}
              </span>
            </div>

            <!-- Cancellation Reason -->
            <div *ngIf="a.cancellationReason"
                 class="mb-4 px-3.5 py-2.5 rounded-xl bg-red-50/70 dark:bg-red-950/30 border border-red-200/70 dark:border-red-900/50 text-xs text-red-700 dark:text-red-300 flex items-start gap-2">
              <mat-icon class="!text-[16px] shrink-0 mt-0.5">info</mat-icon>
              <span><strong>{{ 'APPOINTMENT.CANCEL_REASON' | translate }}:</strong> {{ a.cancellationReason }}</span>
            </div>

            <!-- Footer Actions -->
            <div class="mt-auto pt-3 border-t border-surface-100 dark:border-surface-800 flex flex-wrap items-center gap-2">
              <a *ngIf="a.isTelemedicine && a.telemedicineUrl && a.status !== 'Cancelled' && a.status !== 'Completed'"
                 [href]="a.telemedicineUrl" target="_blank" rel="noopener"
                 class="btn-sm rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm">
                <mat-icon class="!text-[16px]">videocam</mat-icon>
                <span>{{ isAr() ? 'دخول مكالمة الفيديو' : 'Join Video' }}</span>
              </a>

              <button *ngIf="a.status === 'Completed'" type="button" (click)="rate(a)"
                      class="btn-sm rounded-xl bg-amber-500 hover:bg-amber-600 text-white shadow-sm flex-1 sm:flex-initial">
                <mat-icon class="!text-[16px]">star</mat-icon>
                <span>{{ 'REVIEW.TITLE' | translate }}</span>
              </button>

              <button *ngIf="canReschedule(a.status)" type="button" (click)="reschedule(a)"
                      class="btn-secondary btn-sm rounded-xl flex-1 sm:flex-initial">
                <mat-icon class="!text-[16px]">event_repeat</mat-icon>
                <span>{{ 'APPOINTMENT.RESCHEDULE_TITLE' | translate }}</span>
              </button>

              <button *ngIf="a.status !== 'Cancelled'" type="button" (click)="openChat(a)"
                      class="btn-secondary btn-sm rounded-xl">
                <mat-icon class="!text-[16px]">chat_bubble_outline</mat-icon>
                <span>{{ isAr() ? 'محادثة' : 'Chat' }}</span>
              </button>

              <button *ngIf="canCancel(a.status)" type="button" (click)="cancel(a)"
                      [matTooltip]="'APPOINTMENT.CANCEL_TITLE' | translate"
                      class="ms-auto w-9 h-9 rounded-xl border border-red-200/80 dark:border-red-900/60 bg-red-50/70 dark:bg-red-950/30 text-red-600 dark:text-red-400 hover:bg-red-100 flex items-center justify-center transition-colors">
                <mat-icon class="!text-[18px]">cancel</mat-icon>
              </button>
            </div>
          </div>
        </article>
      </div>
    </div>
  `
})
export class PatientAppointmentsComponent implements OnInit {
  private data = inject(DataService);
  private dialog = inject(MatDialog);
  private toast = inject(ToastService);
  private lang = inject(LanguageService);
  private translate = inject(TranslateService);

  loading = signal(true);
  allAppointments = signal<AppointmentDto[]>([]);
  filter = signal('');
  search = signal('');

  isAr = computed(() => this.lang.currentLang() === 'ar');

  readonly tabs = [
    { id: '', labelKey: 'COMMON.ALL' },
    { id: 'Pending', labelKey: 'STATUS.Pending' },
    { id: 'Confirmed', labelKey: 'STATUS.Confirmed' },
    { id: 'CheckedIn', labelKey: 'STATUS.CheckedIn' },
    { id: 'Completed', labelKey: 'STATUS.Completed' },
    { id: 'Cancelled', labelKey: 'STATUS.Cancelled' }
  ];

  filteredAppointments = computed(() => {
    const f = this.filter();
    const q = this.search().trim().toLowerCase();
    return this.allAppointments().filter(a => {
      if (f && a.status !== f) return false;
      if (!q) return true;
      return (a.doctorName || '').toLowerCase().includes(q)
        || (a.doctorSpecialty || '').toLowerCase().includes(q)
        || (a.clinicName || '').toLowerCase().includes(q)
        || (a.confirmationCode || '').toLowerCase().includes(q);
    });
  });

  ngOnInit() { this.load(); }

  tabCount(id: string): number {
    if (!id) return this.allAppointments().length;
    return this.allAppointments().filter(a => a.status === id).length;
  }

  load() {
    this.loading.set(true);
    this.data.listAppointments(1, 100).subscribe({
      next: r => { this.allAppointments.set(r.items || []); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  canCancel(s: string) {
    return ['Pending', 'Confirmed', 'Rescheduled'].includes(s);
  }

  canReschedule(s: string) {
    return ['Pending', 'Confirmed', 'Rescheduled'].includes(s);
  }

  cancel(a: AppointmentDto) {
    const ref = this.dialog.open(CancelAppointmentDialogComponent, { width: '440px', maxWidth: '94vw' });
    ref.afterClosed().subscribe((reason: string | undefined) => {
      if (!reason) return;
      this.data.cancelAppointment(a.id, reason).subscribe({
        next: () => {
          this.toast.success(this.translate.instant('APPOINTMENT.CANCELLED'));
          this.load();
        },
        error: err => this.toast.error(err?.error?.message || this.translate.instant('COMMON.SAVE_FAILED'))
      });
    });
  }

  reschedule(a: AppointmentDto) {
    const ref = this.dialog.open(RescheduleDialogComponent, {
      width: '520px',
      maxWidth: '95vw',
      data: { doctorId: a.doctorId, clinicId: a.clinicId, doctorName: a.doctorName, currentStart: a.scheduledStart }
    });
    ref.afterClosed().subscribe((newStart: string | undefined) => {
      if (!newStart) return;
      this.data.rescheduleAppointment(a.id, newStart).subscribe({
        next: () => {
          this.toast.success(this.translate.instant('APPOINTMENT.RESCHEDULED'));
          this.load();
        },
        error: err => this.toast.error(err.error?.message || this.translate.instant('COMMON.SAVE_FAILED'))
      });
    });
  }

  openChat(a: AppointmentDto) {
    this.dialog.open(AppointmentChatDialogComponent, {
      data: { appointment: a },
      width: '520px',
      maxWidth: '95vw',
      panelClass: '!p-0'
    });
  }

  rate(a: AppointmentDto) {
    const ref = this.dialog.open(ReviewDialogComponent, { width: '450px', maxWidth: '94vw' });
    ref.afterClosed().subscribe(res => {
      if (!res) return;
      this.data.createReview({ appointmentId: a.id, rating: res.rating, comment: res.comment, isAnonymous: res.isAnonymous })
        .subscribe({
          next: () => this.toast.success(this.translate.instant('REVIEW.SUCCESS')),
          error: () => this.toast.error(this.translate.instant('REVIEW.ERROR'))
        });
    });
  }

  initials(name: string): string {
    return (name || '?').split(' ').filter(Boolean).map(x => x[0]).join('').slice(0, 2).toUpperCase();
  }

  statusBar(s: string): string {
    switch (s) {
      case 'Pending': return 'bg-gradient-to-r from-amber-400 to-amber-500';
      case 'Confirmed': case 'CheckedIn': return 'bg-gradient-to-r from-[#0A4D68] to-[#0D9488]';
      case 'InProgress': return 'bg-gradient-to-r from-indigo-500 to-violet-500';
      case 'Completed': return 'bg-gradient-to-r from-emerald-500 to-teal-500';
      case 'Cancelled': case 'NoShow': return 'bg-gradient-to-r from-red-500 to-rose-500';
      default: return 'bg-surface-300 dark:bg-surface-600';
    }
  }

  badge(s: string) {
    switch (s) {
      case 'Pending': return 'badge-warning';
      case 'Confirmed': case 'CheckedIn': case 'InProgress': return 'badge-info';
      case 'Completed': return 'badge-success';
      case 'Cancelled': case 'NoShow': return 'badge-danger';
      default: return 'badge-muted';
    }
  }

  isOnlinePaymentMethod(m: any): boolean {
    const v = String(m ?? '').toLowerCase();
    return v === '3' || v === 'vodafonecash' || v === '4' || v === 'instapay';
  }

  paymentKey(m: PaymentMethod | string | null | undefined): string {
    const v = typeof m === 'string' ? m : String(m ?? '');
    switch (v.toLowerCase()) {
      case '1': case 'cash': return 'CASH';
      case '2': case 'card': case 'creditcard': return 'CARD';
      case '3': case 'vodafonecash': case 'vodafone_cash': return 'VODAFONE_CASH';
      case '4': case 'instapay': return 'INSTAPAY';
      default: return '';
    }
  }

  formatFullDate(iso: string) {
    return new Date(iso).toLocaleDateString(this.isAr() ? 'ar-EG' : 'en-US', { weekday: 'short', day: 'numeric', month: 'short' });
  }

  formatTime(iso: string) {
    return new Date(iso).toLocaleTimeString(this.isAr() ? 'ar-EG' : 'en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
  }
}
