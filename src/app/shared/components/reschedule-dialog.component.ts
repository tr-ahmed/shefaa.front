import { Component, Inject, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { TranslateModule } from '@ngx-translate/core';
import { DataService } from '../../core/services/data.service';
import { DayAvailabilityDto, TimeSlotDto } from '../../core/models';

export interface RescheduleDialogData {
  doctorId: number;
  clinicId?: number;
  doctorName?: string;
  currentStart?: string;
}

@Component({
  selector: 'app-reschedule-dialog',
  standalone: true,
  imports: [CommonModule, FormsModule, MatDialogModule, MatButtonModule, MatIconModule, TranslateModule],
  template: `
    <div class="p-6 max-w-lg w-full">
      <div class="flex items-center justify-between gap-3 mb-4">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 flex items-center justify-center">
            <mat-icon>event_repeat</mat-icon>
          </div>
          <div>
            <h2 class="text-lg font-bold text-surface-900 dark:text-white">{{ 'APPOINTMENT.RESCHEDULE_TITLE' | translate }}</h2>
            <p *ngIf="dialogData?.doctorName" class="text-xs text-surface-500 dark:text-surface-400">{{ dialogData.doctorName }}</p>
          </div>
        </div>
        <button mat-icon-button mat-dialog-close><mat-icon>close</mat-icon></button>
      </div>

      <!-- 14-Day Smart Availability Strip -->
      <div class="mb-4">
        <label class="label">{{ 'DOCTORS.PICK_DATE' | translate }}</label>
        <div *ngIf="loadingCal()" class="flex gap-2 overflow-x-auto pb-2">
          <div *ngFor="let i of [1,2,3,4,5]" class="skeleton w-16 h-20 rounded-xl shrink-0"></div>
        </div>
        <div *ngIf="!loadingCal() && calendar().length > 0" class="flex gap-2 overflow-x-auto pb-2">
          <button *ngFor="let day of calendar()" type="button"
                  (click)="selectDay(day.date)"
                  [disabled]="day.availableSlots === 0"
                  class="flex flex-col items-center justify-center min-w-[68px] py-2.5 px-2 rounded-xl border text-center transition-all shrink-0"
                  [ngClass]="selectedDate === day.date
                    ? 'bg-primary-600 text-white border-primary-600 shadow-md'
                    : day.availableSlots > 0
                      ? 'bg-white dark:bg-surface-800 border-surface-200 dark:border-surface-700 hover:border-primary-400 cursor-pointer'
                      : 'bg-surface-50 dark:bg-surface-900 border-surface-100 dark:border-surface-800 opacity-45 cursor-not-allowed'">
            <span class="text-[10px] uppercase font-semibold opacity-80">{{ formatWeekday(day.date) }}</span>
            <span class="text-lg font-bold leading-tight my-0.5">{{ formatDayNum(day.date) }}</span>
            <span class="text-[10px] font-medium px-1.5 py-0.5 rounded-full"
                  [ngClass]="selectedDate === day.date
                    ? 'bg-white/20 text-white'
                    : day.availableSlots > 0
                      ? 'bg-emerald-50 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300'
                      : 'text-surface-400'">
              {{ day.availableSlots > 0 ? day.availableSlots : '—' }}
            </span>
          </button>
        </div>

        <!-- Fallback Custom Date Picker -->
        <div class="mt-2">
          <input type="date" [(ngModel)]="selectedDate" (ngModelChange)="loadSlots()" class="input !py-2 text-sm" [min]="minDate">
        </div>
      </div>

      <!-- Time Slots Grid -->
      <div class="mb-4">
        <label class="label">{{ 'DOCTORS.AVAILABLE_SLOTS' | translate }}</label>
        <div *ngIf="loadingSlots()" class="grid grid-cols-3 gap-2 py-2">
          <div *ngFor="let i of [1,2,3,4,5,6]" class="skeleton h-10 rounded-xl"></div>
        </div>

        <div *ngIf="!loadingSlots() && slots().length === 0 && selectedDate" class="empty-state !py-6 rounded-xl bg-surface-50 dark:bg-surface-800/50">
          <mat-icon class="text-3xl text-slate-300 dark:text-slate-600">event_busy</mat-icon>
          <p class="text-sm text-slate-500 dark:text-slate-400">{{ 'DOCTORS.NO_SLOTS' | translate }}</p>
        </div>

        <div *ngIf="!loadingSlots() && slots().length > 0" class="grid grid-cols-3 gap-2 max-h-52 overflow-y-auto pe-1">
          <button *ngFor="let s of slots()" type="button"
                  [disabled]="!s.isAvailable"
                  (click)="selectedSlot = s"
                  class="py-2.5 px-2 rounded-xl border text-xs font-semibold transition-all"
                  [ngClass]="selectedSlot?.start === s.start
                    ? 'bg-primary-600 text-white border-primary-600 shadow-sm'
                    : s.isAvailable
                      ? 'bg-white dark:bg-surface-800 border-surface-200 dark:border-surface-700 hover:border-primary-400 hover:bg-primary-50/50'
                      : 'bg-surface-50 dark:bg-surface-900 border-surface-100 dark:border-surface-800 text-surface-400 line-through opacity-50 cursor-not-allowed'">
            {{ formatTime(s.start) }}
          </button>
        </div>
      </div>

      <div class="flex justify-end gap-2 mt-4 pt-4 border-t border-surface-100 dark:border-surface-700">
        <button mat-dialog-close class="btn-secondary">{{ 'COMMON.CANCEL' | translate }}</button>
        <button [disabled]="!selectedSlot" (click)="confirm()" class="btn-primary">
          <mat-icon class="!text-[18px]">check</mat-icon>
          {{ 'COMMON.CONFIRM' | translate }}
        </button>
      </div>
    </div>
  `
})
export class RescheduleDialogComponent implements OnInit {
  private data = inject(DataService);
  public dialogRef = inject(MatDialogRef<RescheduleDialogComponent>);

  selectedDate = '';
  selectedSlot: TimeSlotDto | null = null;
  calendar = signal<DayAvailabilityDto[]>([]);
  slots = signal<TimeSlotDto[]>([]);
  loadingCal = signal(true);
  loadingSlots = signal(false);
  minDate = '';

  constructor(@Inject(MAT_DIALOG_DATA) public dialogData: RescheduleDialogData) {}

  ngOnInit() {
    const today = new Date();
    this.minDate = today.toISOString().split('T')[0];

    if (!this.dialogData?.doctorId) {
      this.loadingCal.set(false);
      return;
    }

    this.data.getAvailabilityCalendar(this.dialogData.doctorId, this.dialogData.clinicId, 14).subscribe({
      next: days => {
        this.calendar.set(days ?? []);
        this.loadingCal.set(false);
        const firstOpen = days.find(d => d.availableSlots > 0);
        this.selectedDate = firstOpen ? firstOpen.date : this.minDate;
        this.loadSlots();
      },
      error: () => {
        this.loadingCal.set(false);
        this.selectedDate = this.minDate;
        this.loadSlots();
      }
    });
  }

  selectDay(date: string) {
    this.selectedDate = date;
    this.loadSlots();
  }

  loadSlots() {
    if (!this.selectedDate || !this.dialogData?.doctorId) return;
    this.loadingSlots.set(true);
    this.selectedSlot = null;
    this.data.getAvailableSlots(this.dialogData.doctorId, this.selectedDate, this.dialogData.clinicId || undefined).subscribe({
      next: s => { this.slots.set(s ?? []); this.loadingSlots.set(false); },
      error: () => { this.slots.set([]); this.loadingSlots.set(false); }
    });
  }

  confirm() {
    if (this.selectedSlot) {
      this.dialogRef.close(this.selectedSlot.start);
    }
  }

  formatWeekday(isoDate: string) {
    return new Date(isoDate + 'T00:00:00Z').toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' });
  }

  formatDayNum(isoDate: string) {
    return new Date(isoDate + 'T00:00:00Z').getUTCDate();
  }

  formatTime(iso: string) {
    return new Date(iso).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
  }
}
