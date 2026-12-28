import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { TranslateModule } from '@ngx-translate/core';
import { AuthService } from '../../core/services/auth.service';
import { DataService } from '../../core/services/data.service';
import { LanguageService } from '../../core/services/language.service';
import { RealtimeService } from '../../core/services/realtime.service';
import { ToastService } from '../../core/services/toast.service';
import { ClinicDto, ClinicQueueSummaryDto, DoctorDto } from '../../core/models';

@Component({
  selector: 'app-clinic-queue',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, DatePipe, MatIconModule, MatButtonModule, TranslateModule],
  template: `
    <div class="page-header">
      <div>
        <h1 class="page-title">{{ isAr() ? 'قائمة الانتظار والحضور الفوري' : 'Facility Queue & Walk-In' }}</h1>
        <p class="page-subtitle">{{ isAr() ? 'إدارة غرفة الانتظار اليومية، تسجيل الحضور، ونداء المريض التالي' : "Manage today's live waiting room, check-ins, and walk-in patients" }}</p>
      </div>
      <div class="flex flex-wrap gap-2">
        <a *ngIf="selectedClinicId"
           [routerLink]="['/queue-display', selectedClinicId]"
           [queryParams]="selectedDoctorId ? { doctorId: selectedDoctorId } : {}"
           target="_blank"
           class="btn-secondary btn-sm !border-[#0D9488]/40 !text-[#0A4D68] dark:!text-teal-300 hover:!bg-[#eef9fa] dark:hover:!bg-teal-950/40">
          <mat-icon class="!text-[18px]">tv</mat-icon>
          <span>{{ isAr() ? 'شاشة النداء الآلي (TV)' : 'Calling TV Screen' }}</span>
        </a>
        <button (click)="refresh()" class="btn-secondary btn-sm">
          <mat-icon class="!text-[18px]">refresh</mat-icon>
          <span>{{ 'COMMON.REFRESH' | translate }}</span>
        </button>
        <button (click)="callNext()" [disabled]="!selectedClinicId || !selectedDoctorId || busy()" class="btn-primary btn-sm">
          <mat-icon class="!text-[18px]">campaign</mat-icon>
          <span>{{ isAr() ? 'نداء المريض التالي' : 'Call Next Patient' }}</span>
        </button>
      </div>
    </div>

    <!-- Filters -->
    <div class="card p-4 mb-6 grid sm:grid-cols-3 gap-3 items-end">
      <div>
        <label class="label">{{ 'ADMIN.CLINIC' | translate }}</label>
        <select [(ngModel)]="selectedClinicId" (ngModelChange)="onClinicChange()" class="input">
          <option [ngValue]="0" disabled>{{ 'ADMIN.SELECT_OPTION' | translate }}</option>
          <option *ngFor="let c of clinics()" [ngValue]="c.id">{{ isAr() ? (c.nameAr || c.name) : c.name }}</option>
        </select>
      </div>
      <div>
        <label class="label">{{ 'ADMIN.DOCTOR' | translate }}</label>
        <select [(ngModel)]="selectedDoctorId" (ngModelChange)="refresh()" [disabled]="isDoctor()" class="input">
          <option *ngIf="!isDoctor()" [ngValue]="0">{{ 'COMMON.ALL' | translate }} — {{ 'NAV.DOCTORS' | translate }}</option>
          <option *ngFor="let d of doctors()" [ngValue]="d.id">{{ d.fullName }}</option>
        </select>
      </div>
      <div class="flex items-center gap-2 text-xs text-surface-500 pb-2.5">
        <span class="w-2.5 h-2.5 rounded-full shrink-0" [ngClass]="realtime.connected() ? 'bg-emerald-500' : 'bg-amber-400'"></span>
        <span>{{ realtime.connected() ? (isAr() ? 'متصل بالتحديث الفوري (Live)' : 'Live SignalR Connected') : (isAr() ? 'جاري الاتصال...' : 'Connecting...') }}</span>
      </div>
    </div>

    <!-- KPI Row -->
    <div *ngIf="summary()" class="grid sm:grid-cols-3 gap-4 mb-6">
      <div class="card p-5 border-s-4 border-s-primary-600">
        <div class="text-xs text-surface-500 uppercase font-semibold">{{ isAr() ? 'قيد الكشف الآن' : 'Now Serving' }}</div>
        <div class="text-3xl font-extrabold text-primary-700 dark:text-primary-300 mt-1">
          {{ summary()?.currentlyServing ? '#' + summary()!.currentlyServing!.queueNumber : '—' }}
        </div>
        <div class="text-sm text-surface-600 dark:text-surface-300 mt-1 truncate">
          {{ summary()?.currentlyServing?.patientName || (isAr() ? 'لا يوجد كشف نشط حالياً' : 'No active consultation') }}
        </div>
      </div>
      <div class="card p-5 border-s-4 border-s-amber-500">
        <div class="text-xs text-surface-500 uppercase font-semibold">{{ isAr() ? 'في الانتظار' : 'Waiting in Queue' }}</div>
        <div class="text-3xl font-extrabold text-amber-600 mt-1">{{ summary()?.waitingCount ?? 0 }}</div>
      </div>
      <div class="card p-5 border-s-4 border-s-emerald-500">
        <div class="text-xs text-surface-500 uppercase font-semibold">{{ isAr() ? 'مكتمل اليوم' : 'Completed Today' }}</div>
        <div class="text-3xl font-extrabold text-emerald-600 mt-1">{{ summary()?.completedToday ?? 0 }}</div>
      </div>
    </div>

    <div class="grid lg:grid-cols-3 gap-6">
      <!-- Walk-In Registration Form -->
      <div class="card p-5 lg:col-span-1 h-fit">
        <h2 class="text-base font-bold text-surface-900 dark:text-white mb-4 flex items-center gap-2">
          <mat-icon class="text-primary-600">person_add</mat-icon>
          <span>{{ isAr() ? 'تسجيل مريض حضور فوري (Walk-In)' : 'Register Walk-In Patient' }}</span>
        </h2>
        <form (ngSubmit)="registerWalkIn()" class="space-y-3">
          <div>
            <label class="label">{{ isAr() ? 'اسم المريض بالكامل' : 'Patient Full Name' }} <span class="text-red-500">*</span></label>
            <input [(ngModel)]="walkInName" name="walkInName" class="input" required [placeholder]="isAr() ? 'مثال: محمد أحمد' : 'e.g. Mohamed Ahmed'">
          </div>
          <div>
            <label class="label">{{ 'COMMON.PHONE' | translate }}</label>
            <input [(ngModel)]="walkInPhone" name="walkInPhone" type="tel" inputmode="tel" dir="ltr" class="input" placeholder="01xxxxxxxxx">
          </div>
          <div>
            <label class="label">{{ isAr() ? 'سبب الزيارة' : 'Reason for Visit' }}</label>
            <input [(ngModel)]="walkInReason" name="walkInReason" class="input" [placeholder]="isAr() ? 'كشف دوري' : 'Routine checkup'">
          </div>
          <button type="submit" [disabled]="busy() || !selectedClinicId || !selectedDoctorId || !walkInName.trim()"
                  class="btn-primary w-full">
            <mat-icon class="!text-[18px]">add_circle</mat-icon>
            <span>{{ isAr() ? 'إضافة لقائمة الانتظار' : 'Add to Queue' }}</span>
          </button>
          <p *ngIf="!selectedDoctorId" class="text-xs text-amber-600 dark:text-amber-400">
            {{ isAr() ? 'اختر طبيباً محدداً بالأعلى لتسجيل مريض فوري أو نداء الدور التالي.' : 'Select a specific doctor above to register a walk-in or call next.' }}
          </p>
        </form>
      </div>

      <!-- Queue List -->
      <div class="card p-5 lg:col-span-2">
        <h2 class="text-base font-bold text-surface-900 dark:text-white mb-4 flex items-center gap-2">
          <mat-icon class="text-primary-600">groups</mat-icon>
          <span>{{ isAr() ? 'قائمة انتظار اليوم' : "Today's Queue" }}</span>
          <span class="badge badge-info">{{ summary()?.entries?.length ?? 0 }}</span>
        </h2>

        <div *ngIf="!summary()?.entries?.length" class="empty-state py-12">
          <mat-icon class="!w-12 !h-12 !text-[48px] text-surface-300 dark:text-surface-600 mb-2">event_seat</mat-icon>
          <p class="text-sm text-surface-500">{{ isAr() ? 'لا يوجد مرضى في الانتظار حالياً' : 'No patients in the waiting queue right now.' }}</p>
        </div>

        <div class="space-y-2.5">
          <div *ngFor="let item of summary()?.entries"
               class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl border transition-all"
               [ngClass]="item.status === 'InProgress'
                 ? 'border-primary-400 bg-primary-50/60 dark:bg-primary-950/40'
                 : 'border-surface-200/80 dark:border-surface-700 bg-surface-50/50 dark:bg-surface-800/40'">
            <div class="flex items-center gap-3 min-w-0">
              <div class="w-11 h-11 rounded-xl flex items-center justify-center font-extrabold text-base shrink-0"
                   [ngClass]="item.status === 'InProgress'
                     ? 'bg-primary-600 text-white'
                     : 'bg-white dark:bg-surface-700 text-surface-700 dark:text-surface-200 border border-surface-200 dark:border-surface-600'">
                #{{ item.queueNumber }}
              </div>
              <div class="min-w-0">
                <div class="font-bold text-surface-900 dark:text-white truncate flex items-center gap-2">
                  <span>{{ item.patientName }}</span>
                  <span *ngIf="item.isWalkIn" class="badge badge-warning text-[10px]">Walk-In</span>
                </div>
                <div class="text-xs text-surface-500 dark:text-surface-400 truncate">
                  {{ item.doctorName }}
                  <span *ngIf="item.checkedInAt"> · {{ item.checkedInAt | date:'shortTime' }}</span>
                </div>
              </div>
            </div>

            <div class="flex items-center gap-2 shrink-0">
              <span class="badge"
                    [ngClass]="item.status === 'InProgress' ? 'badge-info' : 'badge-warning'">
                {{ ('STATUS.' + item.status) | translate }}
              </span>
              <button *ngIf="item.status === 'InProgress'" (click)="complete(item.appointmentId)" class="btn-primary btn-sm">
                <mat-icon class="!text-[16px]">check</mat-icon>
                <span>{{ isAr() ? 'إنهاء الكشف' : 'Complete' }}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class ClinicQueueComponent implements OnInit {
  private auth = inject(AuthService);
  private data = inject(DataService);
  private lang = inject(LanguageService);
  private toast = inject(ToastService);
  private destroyRef = inject(DestroyRef);
  realtime = inject(RealtimeService);

  clinics = signal<ClinicDto[]>([]);
  doctors = signal<DoctorDto[]>([]);
  summary = signal<ClinicQueueSummaryDto | null>(null);
  busy = signal(false);

  isAr = computed(() => this.lang.currentLang() === 'ar');
  isDoctor = computed(() => this.auth.hasRole('Doctor') && !this.auth.hasRole('SystemAdmin') && !this.auth.hasRole('ClinicAdmin'));
  isClinicAdmin = computed(() => this.auth.hasRole('ClinicAdmin') && !this.auth.hasRole('SystemAdmin'));

  selectedClinicId = 0;
  selectedDoctorId = 0;
  walkInName = '';
  walkInPhone = '';
  walkInReason = '';

  ngOnInit() {
    this.realtime.connect();
    const sub = this.realtime.queueUpdated$.subscribe(evt => {
      if (evt.clinicId === this.selectedClinicId && (!this.selectedDoctorId || evt.doctorId === this.selectedDoctorId)) {
        this.summary.set(evt.summary);
      }
    });
    this.destroyRef.onDestroy(() => {
      sub.unsubscribe();
      if (this.selectedClinicId) this.realtime.leaveClinicQueue(this.selectedClinicId);
    });

    if (this.isDoctor()) {
      this.data.getDoctorMe().subscribe(doc => {
        this.doctors.set([doc]);
        this.selectedDoctorId = doc.id;
        this.data.getDoctorClinics(doc.id).subscribe(list => {
          this.clinics.set(list || []);
          if (list?.length) {
            this.selectedClinicId = list[0].id;
            this.onClinicChange();
          }
        });
      });
    } else if (this.isClinicAdmin()) {
      this.data.getMyClinics().subscribe(list => {
        this.clinics.set(list || []);
        if (list?.length) {
          this.selectedClinicId = list[0].id;
          this.onClinicChange();
        }
      });
    } else {
      this.data.listClinics(1, 100).subscribe(res => {
        this.clinics.set(res.items ?? []);
        if (res.items?.length) {
          this.selectedClinicId = res.items[0].id;
          this.onClinicChange();
        }
      });
    }
  }

  onClinicChange() {
    if (!this.selectedClinicId) return;
    this.realtime.joinClinicQueue(this.selectedClinicId);
    if (!this.isDoctor()) {
      this.data.listDoctors(1, 100, undefined, undefined, false, this.selectedClinicId).subscribe(res => {
        const list = res.items ?? [];
        this.doctors.set(list);
        if (this.selectedDoctorId && !list.some(d => d.id === this.selectedDoctorId)) {
          this.selectedDoctorId = 0;
        }
        this.refresh();
      });
    } else {
      this.refresh();
    }
  }

  refresh() {
    if (!this.selectedClinicId) return;
    this.data.getClinicQueue(this.selectedClinicId, this.selectedDoctorId || undefined).subscribe({
      next: s => this.summary.set(s),
      error: () => {}
    });
  }

  registerWalkIn() {
    if (!this.selectedClinicId || !this.selectedDoctorId || !this.walkInName.trim()) return;
    this.busy.set(true);
    this.data.createWalkIn({
      clinicId: this.selectedClinicId,
      doctorId: this.selectedDoctorId,
      patientName: this.walkInName.trim(),
      patientPhone: this.walkInPhone.trim() || null,
      reasonForVisit: this.walkInReason.trim() || null
    }).subscribe({
      next: res => {
        this.toast.success(res.message || (this.isAr() ? 'تمت الإضافة لقائمة الانتظار' : 'Walk-in added to queue.'));
        this.walkInName = '';
        this.walkInPhone = '';
        this.walkInReason = '';
        this.busy.set(false);
        this.refresh();
      },
      error: err => {
        this.toast.error(err?.error?.message || (this.isAr() ? 'تعذر تسجيل المريض' : 'Failed to register walk-in.'));
        this.busy.set(false);
      }
    });
  }

  callNext() {
    if (!this.selectedClinicId || !this.selectedDoctorId) return;
    this.busy.set(true);
    this.data.callNextInQueue(this.selectedClinicId, this.selectedDoctorId).subscribe({
      next: res => {
        this.toast.success(res.message || (this.isAr() ? 'تم نداء المريض التالي' : 'Next patient called.'));
        this.busy.set(false);
        this.refresh();
      },
      error: err => {
        this.toast.warning(err?.error?.message || (this.isAr() ? 'قائمة الانتظار فارغة' : 'Queue is empty.'));
        this.busy.set(false);
      }
    });
  }

  complete(appointmentId: number) {
    this.data.updateAppointmentStatus(appointmentId, 'Completed').subscribe({
      next: () => {
        this.toast.success(this.isAr() ? 'تم إنهاء الكشف بنجاح' : 'Appointment marked Completed.');
        this.refresh();
      }
    });
  }
}
