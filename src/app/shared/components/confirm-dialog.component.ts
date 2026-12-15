import { Component, Inject, Injectable, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { TranslateModule } from '@ngx-translate/core';
import { Observable, map } from 'rxjs';

export type ConfirmDialogVariant = 'danger' | 'warning' | 'primary';

export interface ConfirmDialogData {
  title?: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: ConfirmDialogVariant;
  icon?: string;
}

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatIconModule, TranslateModule],
  template: `
    <div class="p-5 sm:p-6">
      <div class="flex items-start gap-3.5 mb-3">
        <div class="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0" [ngClass]="iconBgClass">
          <mat-icon class="!text-2xl">{{ iconName }}</mat-icon>
        </div>
        <div class="flex-1 min-w-0 pt-0.5">
          <h2 class="text-base sm:text-lg font-bold text-surface-900 dark:text-surface-50 leading-snug">
            {{ data.title || (defaultTitleKey | translate) }}
          </h2>
          <p class="text-sm text-surface-600 dark:text-surface-300 mt-1.5 leading-relaxed">
            {{ data.message }}
          </p>
        </div>
      </div>

      <div class="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 mt-6 pt-4 border-t border-surface-100 dark:border-surface-700/80">
        <button type="button" (click)="dialogRef.close(false)" class="btn-secondary w-full sm:w-auto">
          {{ data.cancelText || ('COMMON.CANCEL' | translate) }}
        </button>
        <button type="button" (click)="dialogRef.close(true)" class="w-full sm:w-auto" [ngClass]="confirmBtnClass">
          {{ data.confirmText || ('COMMON.CONFIRM' | translate) }}
        </button>
      </div>
    </div>
  `
})
export class ConfirmDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<ConfirmDialogComponent, boolean>,
    @Inject(MAT_DIALOG_DATA) public data: ConfirmDialogData
  ) {}

  get variant(): ConfirmDialogVariant {
    return this.data.variant ?? 'danger';
  }

  get iconName(): string {
    if (this.data.icon) return this.data.icon;
    if (this.variant === 'primary') return 'check_circle';
    if (this.variant === 'warning') return 'warning_amber';
    return 'delete_outline';
  }

  get defaultTitleKey(): string {
    if (this.variant === 'primary') return 'COMMON.CONFIRM';
    if (this.variant === 'warning') return 'COMMON.CONFIRM';
    return 'COMMON.DELETE';
  }

  get iconBgClass(): string {
    if (this.variant === 'primary') {
      return 'bg-primary-50 text-primary-600 dark:bg-primary-950/60 dark:text-primary-300';
    }
    if (this.variant === 'warning') {
      return 'bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-300';
    }
    return 'bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-400';
  }

  get confirmBtnClass(): string {
    if (this.variant === 'danger') return 'btn-danger';
    return 'btn-primary';
  }
}

@Injectable({ providedIn: 'root' })
export class ConfirmDialogService {
  private dialog = inject(MatDialog);

  confirm(data: ConfirmDialogData): Observable<boolean> {
    return this.dialog
      .open(ConfirmDialogComponent, {
        data,
        width: '440px',
        maxWidth: '94vw',
        autoFocus: false
      })
      .afterClosed()
      .pipe(map(result => result === true));
  }
}
