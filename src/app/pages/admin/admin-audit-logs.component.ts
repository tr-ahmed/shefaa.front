import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { DataService } from '../../core/services/data.service';
import { AuditLogDto } from '../../core/models';

@Component({
  selector: 'app-admin-audit-logs',
  standalone: true,
  imports: [CommonModule, FormsModule, DatePipe, MatIconModule],
  template: `
    <div class="page-header">
      <div>
        <h1 class="page-title">Medical &amp; Security Audit Log</h1>
        <p class="page-subtitle">Track access and modifications across medical records, attachments, and appointments</p>
      </div>
      <button (click)="load()" class="btn-secondary btn-sm">
        <mat-icon class="!text-[18px]">refresh</mat-icon> Refresh
      </button>
    </div>

    <div class="card p-4 mb-5 grid sm:grid-cols-4 gap-3">
      <input [(ngModel)]="search" (keyup.enter)="load()" class="input" placeholder="Search email, ID, details...">
      <select [(ngModel)]="entityName" (ngModelChange)="load()" class="input">
        <option value="">All Entities</option>
        <option value="MedicalRecord">MedicalRecord</option>
        <option value="Attachment">Attachment</option>
        <option value="Appointment">Appointment</option>
      </select>
      <select [(ngModel)]="action" (ngModelChange)="load()" class="input">
        <option value="">All Actions</option>
        <option value="Read">Read</option>
        <option value="Create">Create</option>
        <option value="Update">Update</option>
        <option value="UpdateStatus">UpdateStatus</option>
        <option value="Upload">Upload</option>
        <option value="Delete">Delete</option>
        <option value="CheckIn">CheckIn</option>
        <option value="CreateWalkIn">CreateWalkIn</option>
        <option value="CallNext">CallNext</option>
      </select>
      <button (click)="load()" class="btn-primary">Filter</button>
    </div>

    <div class="card overflow-hidden">
      <div *ngIf="loading()" class="p-6 text-sm text-surface-500">Loading audit logs...</div>
      <div *ngIf="!loading() && logs().length === 0" class="empty-state py-12">
        <mat-icon class="icon">policy</mat-icon>
        <p>No audit log entries match your filter.</p>
      </div>
      <!-- Mobile Audit Log Cards -->
      <div *ngIf="!loading() && logs().length > 0" class="md:hidden divide-y divide-surface-100 dark:divide-surface-800">
        <div *ngFor="let log of logs()" class="p-4 space-y-2">
          <div class="flex items-start justify-between gap-2">
            <div class="min-w-0">
              <div class="font-bold text-sm text-surface-900 dark:text-white truncate">{{ log.userEmail || log.userId || 'System' }}</div>
              <div class="text-[11px] text-surface-400">{{ log.userRole }} · {{ log.createdAt | date:'short' }}</div>
            </div>
            <span class="badge badge-info shrink-0">{{ log.action }}</span>
          </div>
          <div class="text-xs font-mono text-[#065F46] dark:text-emerald-300">{{ log.entityName }} #{{ log.entityId }}</div>
          <p *ngIf="log.details" class="text-xs text-surface-600 dark:text-surface-300 leading-relaxed">{{ log.details }}</p>
        </div>
      </div>

      <!-- Desktop Table -->
      <div *ngIf="!loading() && logs().length > 0" class="hidden md:block overflow-x-auto">
        <table class="w-full text-sm">
          <thead class="bg-surface-50 dark:bg-surface-800 text-surface-600 dark:text-surface-300 text-xs uppercase">
            <tr>
              <th class="text-start px-4 py-3">Timestamp</th>
              <th class="text-start px-4 py-3">User</th>
              <th class="text-start px-4 py-3">Action</th>
              <th class="text-start px-4 py-3">Entity</th>
              <th class="text-start px-4 py-3">Details</th>
              <th class="text-start px-4 py-3">IP</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-surface-100 dark:divide-surface-800">
            <tr *ngFor="let log of logs()" class="hover:bg-surface-50/70 dark:hover:bg-surface-800/50">
              <td class="px-4 py-3 whitespace-nowrap text-xs text-surface-500">{{ log.createdAt | date:'short' }}</td>
              <td class="px-4 py-3">
                <div class="font-medium text-surface-900 dark:text-white">{{ log.userEmail || log.userId || 'System' }}</div>
                <div class="text-[11px] text-surface-400">{{ log.userRole }}</div>
              </td>
              <td class="px-4 py-3"><span class="badge badge-info">{{ log.action }}</span></td>
              <td class="px-4 py-3 font-mono text-xs">{{ log.entityName }} #{{ log.entityId }}</td>
              <td class="px-4 py-3 text-surface-700 dark:text-surface-300 max-w-md truncate">{{ log.details }}</td>
              <td class="px-4 py-3 font-mono text-xs text-surface-400">{{ log.ipAddress || '—' }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `
})
export class AdminAuditLogsComponent implements OnInit {
  private data = inject(DataService);
  logs = signal<AuditLogDto[]>([]);
  loading = signal(true);

  search = '';
  entityName = '';
  action = '';

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.data.getAuditLogs({
      page: 1,
      pageSize: 100,
      entityName: this.entityName || undefined,
      action: this.action || undefined,
      search: this.search.trim() || undefined
    }).subscribe({
      next: res => {
        this.logs.set(res.items ?? []);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }
}
