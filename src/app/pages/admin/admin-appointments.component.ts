import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { TranslateModule } from '@ngx-translate/core';
import { DataService } from '../../core/services/data.service';
import { AppointmentDto } from '../../core/models';

@Component({
  selector: 'app-admin-appointments',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule, MatButtonModule, TranslateModule],
  template: `
    <div class="page-header">
      <div>
        <h1 class="page-title">{{ 'NAV.APPOINTMENTS' | translate }}</h1>
        <p class="page-subtitle">{{ 'ADMIN.ALL_APPOINTMENTS_DESC' | translate }}</p>
      </div>
      <div class="flex flex-col sm:flex-row sm:items-center gap-2.5 w-full sm:w-auto">
        <div class="relative flex-1 sm:w-64">
          <mat-icon class="absolute start-3 top-1/2 -translate-y-1/2 text-surface-400 !text-[18px] !w-[18px] !h-[18px]">search</mat-icon>
          <input type="search"
                 [ngModel]="search()"
                 (ngModelChange)="search.set($event)"
                 [placeholder]="'COMMON.SEARCH' | translate"
                 class="input ps-9 pe-8">
          <button *ngIf="search()" type="button" (click)="search.set('')"
                  class="absolute end-2 top-1/2 -translate-y-1/2 p-1 rounded-full text-surface-400 hover:text-surface-600">
            <mat-icon class="!text-[16px] !w-4 !h-4">close</mat-icon>
          </button>
        </div>
        <select [(ngModel)]="filter" (change)="load()" class="input sm:w-44" [attr.aria-label]="'COMMON.FILTER' | translate">
          <option value="">{{ 'COMMON.ALL' | translate }}</option>
          <option value="Pending">{{ 'STATUS.Pending' | translate }}</option>
          <option value="Confirmed">{{ 'STATUS.Confirmed' | translate }}</option>
          <option value="Completed">{{ 'STATUS.Completed' | translate }}</option>
          <option value="Cancelled">{{ 'STATUS.Cancelled' | translate }}</option>
        </select>
      </div>
    </div>

    <!-- Loading skeleton -->
    <div *ngIf="loading()" class="card p-6">
      <div class="space-y-4">
        <div class="skeleton h-12 w-full rounded-xl"></div>
        <div class="skeleton h-12 w-full rounded-xl"></div>
        <div class="skeleton h-12 w-full rounded-xl"></div>
        <div class="skeleton h-12 w-full rounded-xl"></div>
        <div class="skeleton h-12 w-full rounded-xl"></div>
      </div>
    </div>

    <!-- Empty state -->
    <div *ngIf="!loading() && filteredItems().length === 0" class="empty-state card">
      <mat-icon class="text-5xl text-slate-300 dark:text-slate-600 mb-3">event_note</mat-icon>
      <p class="text-slate-500 dark:text-slate-400 font-medium">{{ 'COMMON.NO_DATA' | translate }}</p>
    </div>

    <!-- Mobile Card View -->
    <div *ngIf="!loading() && filteredItems().length > 0" class="md:hidden space-y-3">
      <div *ngFor="let a of filteredItems()" class="card p-4 space-y-3">
        <div class="flex items-start justify-between gap-2">
          <div class="min-w-0">
            <div class="font-bold text-surface-900 dark:text-white truncate">{{ a.patientName }}</div>
            <div class="text-xs text-surface-500 dark:text-surface-400 truncate mt-0.5">
              {{ a.doctorName }} <span *ngIf="a.doctorSpecialty">· {{ a.doctorSpecialty }}</span>
            </div>
          </div>
          <span class="badge shrink-0" [ngClass]="badge(a.status)">{{ ('STATUS.' + a.status) | translate }}</span>
        </div>
        <div class="divider"></div>
        <div class="grid grid-cols-2 gap-2 text-xs">
          <div class="flex items-center gap-1.5 text-surface-600 dark:text-surface-300 min-w-0">
            <mat-icon class="!text-[15px] !w-[15px] !h-[15px] text-surface-400 shrink-0">local_hospital</mat-icon>
            <span class="truncate">{{ a.clinicName }}</span>
          </div>
          <div class="flex items-center gap-1.5 text-surface-600 dark:text-surface-300 justify-end">
            <mat-icon class="!text-[15px] !w-[15px] !h-[15px] text-surface-400 shrink-0">schedule</mat-icon>
            <span>{{ a.scheduledStart | date:'shortDate' }} · {{ a.scheduledStart | date:'shortTime' }}</span>
          </div>
        </div>
        <div *ngIf="a.confirmationCode" class="flex items-center justify-between pt-1">
          <span class="text-[11px] text-surface-400">{{ 'ADMIN.CODE' | translate }}</span>
          <code class="text-xs bg-surface-100 dark:bg-surface-700 text-surface-700 dark:text-surface-200 px-2 py-0.5 rounded-lg font-mono">{{ a.confirmationCode }}</code>
        </div>
      </div>
    </div>

    <!-- Desktop Appointments Table -->
    <div *ngIf="!loading() && filteredItems().length > 0" class="hidden md:block card overflow-hidden">
      <div class="table-responsive">
      <table class="w-full text-sm">
        <thead>
          <tr class="text-start text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider border-b border-slate-200 dark:border-slate-700">
            <th class="px-6 py-4 font-semibold text-start">{{ 'ADMIN.PATIENT' | translate }}</th>
            <th class="px-6 py-4 font-semibold text-start">{{ 'ADMIN.DOCTOR' | translate }}</th>
            <th class="px-6 py-4 font-semibold text-start">{{ 'ADMIN.CLINIC' | translate }}</th>
            <th class="px-6 py-4 font-semibold text-start">{{ 'APPOINTMENT.DATE_TIME' | translate }}</th>
            <th class="px-6 py-4 font-semibold text-start">{{ 'COMMON.STATUS' | translate }}</th>
            <th class="px-6 py-4 font-semibold text-start">{{ 'ADMIN.CODE' | translate }}</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let a of filteredItems()"
              class="border-b border-slate-50 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
            <td class="px-6 py-4">
              <span class="font-semibold text-slate-900 dark:text-white">{{ a.patientName }}</span>
            </td>
            <td class="px-6 py-4">
              <div class="font-medium text-slate-800 dark:text-slate-100">{{ a.doctorName }}</div>
              <div class="text-xs text-slate-400 dark:text-slate-500">{{ a.doctorSpecialty }}</div>
            </td>
            <td class="px-6 py-4 text-slate-600 dark:text-slate-300">{{ a.clinicName }}</td>
            <td class="px-6 py-4">
              <div class="text-slate-700 dark:text-slate-200">{{ a.scheduledStart | date:'mediumDate' }}</div>
              <div class="text-xs text-slate-400 dark:text-slate-500">{{ a.scheduledStart | date:'shortTime' }}</div>
            </td>
            <td class="px-6 py-4">
              <span class="badge" [ngClass]="badge(a.status)">{{ ('STATUS.' + a.status) | translate }}</span>
            </td>
            <td class="px-6 py-4">
              <code class="text-xs bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 px-2 py-1 rounded-lg font-mono">{{ a.confirmationCode }}</code>
            </td>
          </tr>
        </tbody>
      </table>
      </div>
    </div>
  `
})
export class AdminAppointmentsComponent implements OnInit {
  private data = inject(DataService);
  loading = signal(true);
  items = signal<AppointmentDto[]>([]);
  search = signal('');
  filter = '';

  filteredItems = computed(() => {
    const q = this.search().trim().toLowerCase();
    if (!q) return this.items();
    return this.items().filter(a =>
      (a.patientName || '').toLowerCase().includes(q) ||
      (a.doctorName || '').toLowerCase().includes(q) ||
      (a.clinicName || '').toLowerCase().includes(q) ||
      (a.confirmationCode || '').toLowerCase().includes(q)
    );
  });

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.data.listAppointments(1, 200, { status: this.filter || undefined }).subscribe({
      next: r => { this.items.set(r.items || []); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  badge(s: string) {
    switch (s) {
      case 'Pending': return 'badge-warning';
      case 'Confirmed': case 'CheckedIn': return 'badge-info';
      case 'Completed': return 'badge-success';
      case 'Cancelled': case 'NoShow': return 'badge-danger';
      default: return 'badge-muted';
    }
  }
}
