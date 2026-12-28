import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-password-strength',
  standalone: true,
  imports: [CommonModule, MatIconModule, TranslateModule],
  template: `
    <div *ngIf="password" class="mt-2 space-y-2 animate-fade-in">
      <!-- 4-segment strength bar -->
      <div class="flex items-center gap-1.5">
        <div *ngFor="let seg of [1, 2, 3, 4]"
             class="h-1.5 flex-1 rounded-full transition-all duration-300"
             [ngClass]="seg <= score ? barColor : 'bg-surface-200 dark:bg-surface-700'">
        </div>
        <span class="text-[11px] font-bold ms-1.5 min-w-[48px] text-end" [ngClass]="textColor">
          {{ strengthKey | translate }}
        </span>
      </div>

      <!-- Compact live rules checklist -->
      <div class="grid grid-cols-2 gap-x-3 gap-y-1 text-[11px]">
        <div class="flex items-center gap-1 transition-colors"
             [ngClass]="hasMinLen ? 'text-emerald-600 dark:text-emerald-400' : 'text-surface-400 dark:text-surface-500'">
          <mat-icon class="!text-[14px] !w-3.5 !h-3.5">{{ hasMinLen ? 'check_circle' : 'radio_button_unchecked' }}</mat-icon>
          <span>{{ 'AUTH.PWD_RULE_LEN' | translate }}</span>
        </div>
        <div class="flex items-center gap-1 transition-colors"
             [ngClass]="hasUpper ? 'text-emerald-600 dark:text-emerald-400' : 'text-surface-400 dark:text-surface-500'">
          <mat-icon class="!text-[14px] !w-3.5 !h-3.5">{{ hasUpper ? 'check_circle' : 'radio_button_unchecked' }}</mat-icon>
          <span>{{ 'AUTH.PWD_RULE_UPPER' | translate }}</span>
        </div>
        <div class="flex items-center gap-1 transition-colors"
             [ngClass]="hasLower ? 'text-emerald-600 dark:text-emerald-400' : 'text-surface-400 dark:text-surface-500'">
          <mat-icon class="!text-[14px] !w-3.5 !h-3.5">{{ hasLower ? 'check_circle' : 'radio_button_unchecked' }}</mat-icon>
          <span>{{ 'AUTH.PWD_RULE_LOWER' | translate }}</span>
        </div>
        <div class="flex items-center gap-1 transition-colors"
             [ngClass]="hasDigit ? 'text-emerald-600 dark:text-emerald-400' : 'text-surface-400 dark:text-surface-500'">
          <mat-icon class="!text-[14px] !w-3.5 !h-3.5">{{ hasDigit ? 'check_circle' : 'radio_button_unchecked' }}</mat-icon>
          <span>{{ 'AUTH.PWD_RULE_DIGIT' | translate }}</span>
        </div>
      </div>
    </div>
  `
})
export class PasswordStrengthComponent {
  @Input() password = '';

  get hasMinLen(): boolean { return (this.password?.length ?? 0) >= 8; }
  get hasUpper(): boolean  { return /[A-Z]/.test(this.password || ''); }
  get hasLower(): boolean  { return /[a-z]/.test(this.password || ''); }
  get hasDigit(): boolean  { return /\d/.test(this.password || ''); }

  get score(): number {
    return (this.hasMinLen ? 1 : 0) + (this.hasUpper ? 1 : 0) + (this.hasLower ? 1 : 0) + (this.hasDigit ? 1 : 0);
  }

  get strengthKey(): string {
    if (this.score <= 1) return 'AUTH.PWD_WEAK';
    if (this.score === 2) return 'AUTH.PWD_FAIR';
    if (this.score === 3) return 'AUTH.PWD_GOOD';
    return 'AUTH.PWD_STRONG';
  }

  get barColor(): string {
    if (this.score <= 1) return 'bg-red-500';
    if (this.score === 2) return 'bg-amber-500';
    if (this.score === 3) return 'bg-[#009A66]';
    return 'bg-emerald-500';
  }

  get textColor(): string {
    if (this.score <= 1) return 'text-red-600 dark:text-red-400';
    if (this.score === 2) return 'text-amber-600 dark:text-amber-400';
    if (this.score === 3) return 'text-[#047857] dark:text-emerald-400';
    return 'text-emerald-600 dark:text-emerald-400';
  }
}
