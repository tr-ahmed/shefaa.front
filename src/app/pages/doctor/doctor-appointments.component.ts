import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { DataService } from '../../core/services/data.service';
import { LanguageService } from '../../core/services/language.service';
import { ToastService } from '../../core/services/toast.service';
import { AppointmentDto } from '../../core/models';
import { AddRecordDialogComponent } from '../../shared/components/add-record-dialog.component';
import { AppointmentChatDialogComponent } from '../../shared/components/appointment-chat-dialog.component';
import { ConfirmDialogService } from '../../shared/components/confirm-dialog.component';

@Component({
  selector: 'app-doctor-appointments',
  standalone: true,
  imports: [
    CommonModule, FormsModule, RouterLink,
    MatIconModule, MatButtonModule, MatDialogModule, MatTooltipModule,
    TranslateModule
  ],
  template: `
    <!-- Header -->
    <div class="page-header animate-fade-in">
      <div>
        <h1 class="page-title">{{ 'NAV.APPOINTMENTS' | translate }}</h1>
        <p class="page-subtitle">{{ 'DOCTOR_PORTAL.UPCOMING_APPOINTMENTS' | translate }}</p>
      </div>
      <div class="flex items-center gap-2">
        <button type="button" (click)="load()" class="btn-secondary btn-sm">
          <mat-icon class="!text-[18px]">refresh</mat-icon>
          <span class="hidden sm:inline">{{ 'COMMON.REFRESH' | translate }}</span>
        </button>
        <a routerLink="/doctor/queue" class="btn-primary btn-sm">
          <mat-icon class="!text-[18px]">groups</mat-icon>
          <span>{{ 'NAV.QUEUE' | translate }}</span>
        </a>
      </div>
    </div>

    <!-- Compact Interactive KPI Strip -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-5 animate-fade-in">
      <button type="button" (click)="setFilter('')"
              class="stat-card text-start transition-all hover:border-primary-300 dark:hover:border-primary-700"
              [ngClass]="filter() === '' ? 'ring-2 ring-primary-500/30 border-primary-400 dark:border-primary-600' : ''">
        <div class="stat-icon bg-primary-50 text-primary-600 dark:bg-primary-950/60 dark:text-primary-300">
          <mat-icon>calendar_month</mat-icon>
        </div>
        <div>
          <div class="stat-value">{{ allAppointments().length }}</div>
          <div class="stat-label">{{ 'COMMON.ALL' | translate }}</div>
        </div>
      </button>

      <button type="button" (click)="setFilter('Pending')"
              class="stat-card text-start transition-all hover:border-amber-300 dark:hover:border-amber-700"
              [ngClass]="filter() === 'Pending' ? 'ring-2 ring-amber-500/30 border-amber-400 dark:border-amber-600' : ''">
        <div class="stat-icon bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-300">
          <mat-icon>hourglass_top</mat-icon>
        </div>
        <div>
          <div class="stat-value">{{ countByStatus('Pending') }}</div>
          <div class="stat-label">{{ 'STATUS.Pending' | translate }}</div>
        </div>
      </button>

      <button type="button" (click)="setFilter('Active')"
              class="stat-card text-start transition-all hover:border-emerald-300 dark:hover:border-teal-700"
              [ngClass]="filter() === 'Active' ? 'ring-2 ring-[#009A66]/30 border-teal-400 dark:border-teal-600' : ''">
        <div class="stat-icon bg-[#E8F8F1] text-[#047857] dark:bg-[#132238]/60 dark:text-emerald-300">
          <mat-icon>event_available</mat-icon>
        </div>
        <div>
          <div class="stat-value">{{ activeCount() }}</div>
          <div class="stat-label">{{ 'STATUS.Confirmed' | translate }} · {{ 'STATUS.CheckedIn' | translate }}</div>
        </div>
      </button>

      <button type="button" (click)="setFilter('Completed')"
              class="stat-card text-start transition-all hover:border-emerald-300 dark:hover:border-emerald-700"
              [ngClass]="filter() === 'Completed' ? 'ring-2 ring-emerald-500/30 border-emerald-400 dark:border-emerald-600' : ''">
        <div class="stat-icon bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-300">
          <mat-icon>task_alt</mat-icon>
        </div>
        <div>
          <div class="stat-value">{{ countByStatus('Completed') }}</div>
          <div class="stat-label">{{ 'STATUS.Completed' | translate }}</div>
        </div>
      </button>
    </div>

    <!-- Unified Search & Filter Pill Bar -->
    <div class="card p-3.5 sm:p-4 mb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-3 animate-fade-in">
      <div class="relative flex-1 lg:max-w-sm">
        <mat-icon class="absolute start-3 top-1/2 -translate-y-1/2 text-surface-400 !text-[18px] !w-[18px] !h-[18px]">search</mat-icon>
        <input type="search"
               [ngModel]="search()"
               (ngModelChange)="search.set($event)"
               [placeholder]="isAr() ? 'ابحث باسم المريض، المنشأة الطبية، أو كود الحجز...' : 'Search patient, facility, or code...'"
               class="input ps-9 pe-8">
        <button *ngIf="search()" type="button" (click)="search.set('')"
                class="absolute end-2 top-1/2 -translate-y-1/2 p-1 rounded-full text-surface-400 hover:text-surface-600">
          <mat-icon class="!text-[16px] !w-4 !h-4">close</mat-icon>
        </button>
      </div>

      <div class="flex items-center gap-1.5 overflow-x-auto pb-0.5">
        <button *ngFor="let tab of filterTabs"
                type="button"
                (click)="setFilter(tab.id)"
                class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all shrink-0"
                [ngClass]="filter() === tab.id
                  ? 'bg-[#065F46] text-white shadow-sm'
                  : 'bg-surface-50 dark:bg-surface-800/80 text-surface-600 dark:text-surface-300 hover:bg-surface-100 dark:hover:bg-surface-700'">
          <span>{{ tab.labelKey | translate }}</span>
          <span class="px-1.5 py-0.5 rounded-full text-[10px] font-bold"
                [ngClass]="filter() === tab.id
                  ? 'bg-white/20 text-white'
                  : 'bg-surface-200/80 dark:bg-surface-700 text-surface-600 dark:text-surface-300'">
            {{ tabCount(tab.id) }}
          </span>
        </button>
      </div>
    </div>

    <!-- Loading Grid Skeleton -->
    <div *ngIf="loading()" class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
      <div *ngFor="let i of [1,2,3,4,5,6]" class="card p-5 space-y-4">
        <div class="flex items-center gap-3">
          <div class="skeleton w-12 h-12 rounded-2xl"></div>
          <div class="flex-1 space-y-2">
            <div class="skeleton h-4 w-3/4 rounded"></div>
            <div class="skeleton h-3 w-1/2 rounded"></div>
          </div>
          <div class="skeleton h-6 w-16 rounded-full"></div>
        </div>
        <div class="skeleton h-16 w-full rounded-xl"></div>
        <div class="flex gap-2 pt-2">
          <div class="skeleton h-9 flex-1 rounded-xl"></div>
          <div class="skeleton h-9 w-9 rounded-xl"></div>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div *ngIf="!loading() && filteredAppointments().length === 0" class="empty-state card animate-fade-in">
      <div class="w-16 h-16 rounded-2xl bg-surface-100 dark:bg-surface-800 flex items-center justify-center mb-4">
        <mat-icon class="!w-8 !h-8 !text-[32px] text-surface-400">event_note</mat-icon>
      </div>
      <p class="font-bold text-surface-700 dark:text-surface-200 mb-1">{{ 'COMMON.NO_DATA' | translate }}</p>
      <p *ngIf="filter() || search()" class="text-xs text-surface-400 mb-3">
        {{ isAr() ? 'جرّب تغيير الفلتر أو البحث لعرض كل المواعيد' : 'Try clearing the filter or search to see all appointments' }}
      </p>
      <button *ngIf="filter() || search()" type="button" (click)="filter.set(''); search.set('')" class="btn-secondary btn-sm">
        {{ 'COMMON.ALL' | translate }}
      </button>
    </div>

    <!-- Modern 3-Column Appointment Card Grid -->
    <div *ngIf="!loading() && filteredAppointments().length > 0"
         class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
      <article *ngFor="let a of filteredAppointments(); let i = index"
               class="card card-hover p-0 overflow-hidden flex flex-col animate-slide-up"
               [style.animation-delay]="(i * 35) + 'ms'">
        <!-- Status Top Accent Bar -->
        <div class="h-1.5 w-full" [ngClass]="statusBarClass(a.status)"></div>

        <div class="p-5 flex-1 flex flex-col">
          <!-- Card Header: Patient + Status -->
          <div class="flex items-start justify-between gap-3 mb-4">
            <div class="flex items-center gap-3 min-w-0">
              <div class="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#065F46] to-[#009A66] text-white flex items-center justify-center text-sm font-extrabold shadow-sm shrink-0">
                {{ initials(a.patientName) }}
              </div>
              <div class="min-w-0">
                <h3 class="font-bold text-base text-surface-900 dark:text-white truncate leading-snug">
                  {{ a.patientName }}
                </h3>
                <div class="flex items-center gap-1.5 mt-0.5 flex-wrap">
                  <code *ngIf="a.confirmationCode"
                        class="text-[11px] font-mono px-1.5 py-0.5 rounded-md bg-surface-100 dark:bg-surface-700/80 text-surface-600 dark:text-surface-300">
                    {{ a.confirmationCode }}
                  </code>
                  <span *ngIf="a.queueNumber" class="text-[11px] font-bold text-primary-600 dark:text-primary-400">
                    #{{ a.queueNumber }}
                  </span>
                  <span *ngIf="a.isTelemedicine"
                        class="inline-flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                    <mat-icon class="!text-[12px] !w-3 !h-3">videocam</mat-icon>
                    {{ isAr() ? 'أونلاين' : 'Online' }}
                  </span>
                </div>
              </div>
            </div>
            <span class="badge shrink-0" [ngClass]="badge(a.status)">
              {{ ('STATUS.' + a.status) | translate }}
            </span>
          </div>

          <!-- Date / Time / Clinic Highlight Panel -->
          <div class="rounded-xl bg-surface-50/90 dark:bg-surface-900/60 border border-surface-100 dark:border-surface-700/70 p-3.5 mb-3.5 space-y-2">
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2 text-xs sm:text-sm font-bold text-surface-800 dark:text-surface-100">
                <mat-icon class="!text-[18px] !w-[18px] !h-[18px] text-[#009A66] shrink-0">calendar_today</mat-icon>
                <span>{{ formatDateLabel(a.scheduledStart) }}</span>
              </div>
              <div class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-surface-800 border border-surface-200/80 dark:border-surface-700 text-xs font-extrabold text-[#065F46] dark:text-emerald-300 shrink-0">
                <mat-icon class="!text-[14px] !w-3.5 !h-3.5">schedule</mat-icon>
                <span>{{ formatTime(a.scheduledStart) }}</span>
              </div>
            </div>

            <div class="flex items-center justify-between gap-2 text-xs text-surface-600 dark:text-surface-300 pt-1 border-t border-surface-200/60 dark:border-surface-700/60">
              <div class="flex items-center gap-1.5 min-w-0">
                <mat-icon class="!text-[16px] !w-4 !h-4 text-surface-400 shrink-0">local_hospital</mat-icon>
                <span class="truncate font-medium">{{ a.clinicName }}</span>
              </div>
              <div *ngIf="a.consultationFee" class="flex items-center gap-1.5 shrink-0">
                <span class="font-bold text-surface-800 dark:text-surface-200">{{ a.consultationFee }} {{ 'COMMON.CURRENCY' | translate }}</span>
                <span class="w-2 h-2 rounded-full"
                      [ngClass]="a.isPaid ? 'bg-emerald-500' : 'bg-amber-400'"
                      [matTooltip]="a.isPaid ? (isAr() ? 'مدفوع' : 'Paid') : (isAr() ? 'الدفع بالمنشأة' : 'Unpaid')"></span>
              </div>
            </div>
          </div>

          <!-- Reason for Visit -->
          <div *ngIf="a.reasonForVisit"
               class="text-xs text-surface-600 dark:text-surface-300 bg-primary-50/40 dark:bg-primary-950/20 border-s-2 border-primary-400 px-3 py-2 rounded-e-lg mb-4 line-clamp-2 leading-relaxed">
            {{ a.reasonForVisit }}
          </div>

          <!-- Card Footer Actions -->
          <div class="mt-auto pt-3 border-t border-surface-100 dark:border-surface-700/80 flex items-center gap-2">
            <!-- Primary Workflow CTA -->
            <button *ngIf="a.status === 'Pending'"
                    type="button"
                    (click)="confirm(a)"
                    [disabled]="busyId() === a.id"
                    class="btn-primary btn-sm flex-1">
              <mat-icon class="!text-[16px]">check_circle</mat-icon>
              <span>{{ 'COMMON.CONFIRM' | translate }}</span>
            </button>

            <button *ngIf="a.status === 'Confirmed'"
                    type="button"
                    (click)="checkIn(a)"
                    [disabled]="busyId() === a.id"
                    class="btn-primary btn-sm flex-1">
              <mat-icon class="!text-[16px]">how_to_reg</mat-icon>
              <span>{{ 'STATUS.CheckedIn' | translate }}</span>
            </button>

            <button *ngIf="a.status === 'CheckedIn' || a.status === 'InProgress'"
                    type="button"
                    (click)="openRecord(a)"
                    class="btn-sm flex-1 bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm">
              <mat-icon class="!text-[16px]">note_add</mat-icon>
              <span>{{ 'DOCTOR_PORTAL.ADD_RECORD' | translate }}</span>
            </button>

            <button *ngIf="a.status === 'Completed'"
                    type="button"
                    (click)="openRecord(a)"
                    class="btn-secondary btn-sm flex-1">
              <mat-icon class="!text-[16px]">note_add</mat-icon>
              <span>{{ 'DOCTOR_PORTAL.ADD_RECORD' | translate }}</span>
            </button>

            <!-- Secondary Icon Actions -->
            <div class="flex items-center gap-1 shrink-0">
              <button *ngIf="a.status === 'CheckedIn' || a.status === 'InProgress'"
                      type="button"
                      (click)="complete(a)"
                      [disabled]="busyId() === a.id"
                      [matTooltip]="'APPOINTMENT.MARK_COMPLETE' | translate"
                      class="w-9 h-9 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 flex items-center justify-center transition-colors">
                <mat-icon class="!text-[18px]">done_all</mat-icon>
              </button>

              <button *ngIf="a.status === 'Pending' || a.status === 'Confirmed'"
                      type="button"
                      (click)="openRecord(a)"
                      [matTooltip]="'DOCTOR_PORTAL.ADD_RECORD' | translate"
                      class="w-9 h-9 rounded-xl border border-surface-200 dark:border-surface-700 bg-white dark:bg-surface-800 text-primary-600 dark:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-950/40 flex items-center justify-center transition-colors">
                <mat-icon class="!text-[18px]">note_add</mat-icon>
              </button>

              <button *ngIf="a.status !== 'Cancelled'"
                      type="button"
                      (click)="openChat(a)"
                      [matTooltip]="isAr() ? 'محادثة المريض' : 'Chat with patient'"
                      class="w-9 h-9 rounded-xl border border-surface-200 dark:border-surface-700 bg-white dark:bg-surface-800 text-surface-600 dark:text-surface-300 hover:border-primary-400 hover:text-primary-600 flex items-center justify-center transition-colors">
                <mat-icon class="!text-[18px]">chat_bubble_outline</mat-icon>
              </button>

              <a *ngIf="a.isTelemedicine && a.telemedicineUrl && a.status !== 'Cancelled'"
                 [href]="a.telemedicineUrl" target="_blank" rel="noopener"
                 [matTooltip]="isAr() ? 'مكالمة فيديو' : 'Video Call'"
                 class="w-9 h-9 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white flex items-center justify-center transition-colors shadow-sm">
                <mat-icon class="!text-[18px]">videocam</mat-icon>
              </a>

              <button *ngIf="a.status !== 'Completed' && a.status !== 'Cancelled' && a.status !== 'NoShow'"
                      type="button"
                      (click)="noShow(a)"
                      [disabled]="busyId() === a.id"
                      [matTooltip]="'APPOINTMENT.MARK_NO_SHOW' | translate"
                      class="w-9 h-9 rounded-xl border border-red-200/80 dark:border-red-900/60 bg-red-50/60 dark:bg-red-950/30 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-950/60 flex items-center justify-center transition-colors">
                <mat-icon class="!text-[18px]">person_off</mat-icon>
              </button>
            </div>
          </div>
        </div>
      </article>
    </div>
  `
})
export class DoctorAppointmentsComponent implements OnInit {
  private data = inject(DataService);
  private dialog = inject(MatDialog);
  private toast = inject(ToastService);
  private lang = inject(LanguageService);
  private translate = inject(TranslateService);
  private confirmDialog = inject(ConfirmDialogService);

  loading = signal(true);
  busyId = signal<number | null>(null);
  allAppointments = signal<AppointmentDto[]>([]);
  filter = signal<string>('');
  search = signal<string>('');

  isAr = computed(() => this.lang.currentLang() === 'ar');

  readonly filterTabs = [
    { id: '', labelKey: 'COMMON.ALL' },
    { id: 'Pending', labelKey: 'STATUS.Pending' },
    { id: 'Confirmed', labelKey: 'STATUS.Confirmed' },
    { id: 'CheckedIn', labelKey: 'STATUS.CheckedIn' },
    { id: 'Completed', labelKey: 'STATUS.Completed' }
  ];

  activeCount = computed(() =>
    this.allAppointments().filter(a => a.status === 'Confirmed' || a.status === 'CheckedIn' || a.status === 'InProgress').length
  );

  filteredAppointments = computed(() => {
    const f = this.filter();
    const q = this.search().trim().toLowerCase();
    return this.allAppointments().filter(a => {
      if (f === 'Active') {
        if (a.status !== 'Confirmed' && a.status !== 'CheckedIn' && a.status !== 'InProgress') return false;
      } else if (f && a.status !== f) {
        return false;
      }
      if (!q) return true;
      return (a.patientName || '').toLowerCase().includes(q)
        || (a.clinicName || '').toLowerCase().includes(q)
        || (a.confirmationCode || '').toLowerCase().includes(q)
        || (a.reasonForVisit || '').toLowerCase().includes(q);
    });
  });

  ngOnInit() { this.load(); }

  setFilter(f: string) {
    this.filter.set(f);
  }

  countByStatus(status: string): number {
    return this.allAppointments().filter(a => a.status === status).length;
  }

  tabCount(tabId: string): number {
    if (!tabId) return this.allAppointments().length;
    return this.countByStatus(tabId);
  }

  load() {
    this.loading.set(true);
    this.data.listAppointments(1, 200).subscribe({
      next: r => { this.allAppointments.set(r.items || []); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  confirm(a: AppointmentDto) {
    this.busyId.set(a.id);
    this.data.updateAppointmentStatus(a.id, 'Confirmed').subscribe({
      next: () => {
        this.busyId.set(null);
        this.toast.success(this.translate.instant('STATUS.Confirmed'));
        this.load();
      },
      error: err => {
        this.busyId.set(null);
        this.toast.error(err.error?.message || this.translate.instant('COMMON.SAVE_FAILED'));
      }
    });
  }

  checkIn(a: AppointmentDto) {
    this.busyId.set(a.id);
    this.data.checkInAppointment(a.id).subscribe({
      next: res => {
        this.busyId.set(null);
        this.toast.success(res.message || this.translate.instant('STATUS.CheckedIn'));
        this.load();
      },
      error: err => {
        this.busyId.set(null);
        this.toast.error(err.error?.message || this.translate.instant('COMMON.SAVE_FAILED'));
      }
    });
  }

  complete(a: AppointmentDto) {
    this.busyId.set(a.id);
    this.data.updateAppointmentStatus(a.id, 'Completed').subscribe({
      next: () => {
        this.busyId.set(null);
        this.toast.success(this.translate.instant('APPOINTMENT.COMPLETED'));
        this.load();
      },
      error: err => {
        this.busyId.set(null);
        this.toast.error(err.error?.message || this.translate.instant('COMMON.SAVE_FAILED'));
      }
    });
  }

  noShow(a: AppointmentDto) {
    this.confirmDialog.confirm({
      title: this.translate.instant('APPOINTMENT.MARK_NO_SHOW'),
      message: this.isAr()
        ? `هل تريد تسجيل عدم حضور المريض (${a.patientName}) لهذا الموعد؟`
        : `Mark patient (${a.patientName}) as No-Show for this appointment?`,
      confirmText: this.translate.instant('APPOINTMENT.MARK_NO_SHOW'),
      variant: 'danger',
      icon: 'person_off'
    }).subscribe(ok => {
      if (!ok) return;
      this.busyId.set(a.id);
      this.data.updateAppointmentStatus(a.id, 'NoShow').subscribe({
        next: () => {
          this.busyId.set(null);
          this.toast.warning(this.translate.instant('APPOINTMENT.NO_SHOW_MARKED'));
          this.load();
        },
        error: err => {
          this.busyId.set(null);
          this.toast.error(err.error?.message || this.translate.instant('COMMON.SAVE_FAILED'));
        }
      });
    });
  }

  openRecord(a: AppointmentDto) {
    const ref = this.dialog.open(AddRecordDialogComponent, { data: a, width: '720px', maxWidth: '95vw' });
    ref.afterClosed().subscribe(saved => { if (saved) this.load(); });
  }

  openChat(a: AppointmentDto) {
    this.dialog.open(AppointmentChatDialogComponent, {
      data: { appointment: a },
      width: '520px',
      maxWidth: '95vw',
      panelClass: '!p-0'
    });
  }

  initials(name: string): string {
    return (name || '?').split(' ').filter(Boolean).map(x => x[0]).join('').slice(0, 2).toUpperCase();
  }

  statusBarClass(s: string): string {
    switch (s) {
      case 'Pending': return 'bg-gradient-to-r from-amber-400 to-amber-500';
      case 'Confirmed': return 'bg-gradient-to-r from-[#065F46] to-[#009A66]';
      case 'CheckedIn': return 'bg-gradient-to-r from-cyan-500 to-teal-500';
      case 'InProgress': return 'bg-gradient-to-r from-indigo-500 to-violet-500';
      case 'Completed': return 'bg-gradient-to-r from-emerald-500 to-teal-500';
      case 'Cancelled':
      case 'NoShow': return 'bg-gradient-to-r from-red-500 to-rose-500';
      default: return 'bg-surface-300 dark:bg-surface-600';
    }
  }

  badge(s: string): string {
    switch (s) {
      case 'Pending': return 'badge-warning';
      case 'Confirmed': case 'CheckedIn': case 'InProgress': return 'badge-info';
      case 'Completed': return 'badge-success';
      case 'Cancelled': case 'NoShow': return 'badge-danger';
      default: return 'badge-muted';
    }
  }

  formatDateLabel(iso: string): string {
    const d = new Date(iso);
    const today = new Date();
    const isSameDay = d.getFullYear() === today.getFullYear() && d.getMonth() === today.getMonth() && d.getDate() === today.getDate();
    if (isSameDay) return this.isAr() ? 'اليوم' : 'Today';
    const tomorrow = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
    const isTomorrow = d.getFullYear() === tomorrow.getFullYear() && d.getMonth() === tomorrow.getMonth() && d.getDate() === tomorrow.getDate();
    if (isTomorrow) return this.isAr() ? 'غداً' : 'Tomorrow';
    return d.toLocaleDateString(this.isAr() ? 'ar-EG' : 'en-US', { weekday: 'short', day: 'numeric', month: 'short' });
  }

  formatTime(iso: string): string {
    return new Date(iso).toLocaleTimeString(this.isAr() ? 'ar-EG' : 'en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
  }
}
