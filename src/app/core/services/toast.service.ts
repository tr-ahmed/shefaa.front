import { Injectable, inject } from '@angular/core';
import { MatSnackBar, MatSnackBarConfig } from '@angular/material/snack-bar';
import { TranslateService } from '@ngx-translate/core';

export type ToastVariant = 'success' | 'error' | 'warning' | 'info';

@Injectable({ providedIn: 'root' })
export class ToastService {
  private snack = inject(MatSnackBar);
  private translate = inject(TranslateService);

  show(message: string, variant: ToastVariant = 'info', duration?: number) {
    const okLabel = this.translate.instant('COMMON.OK');
    const config: MatSnackBarConfig = {
      duration: duration ?? (variant === 'error' ? 4000 : 2500),
      horizontalPosition: 'center',
      verticalPosition: 'bottom',
      panelClass: ['shefaa-toast', `shefaa-toast-${variant}`]
    };
    this.snack.open(message, okLabel, config);
  }

  success(message: string, duration = 2500) {
    this.show(message, 'success', duration);
  }

  error(message: string, duration = 4000) {
    this.show(message, 'error', duration);
  }

  warning(message: string, duration = 3500) {
    this.show(message, 'warning', duration);
  }

  info(message: string, duration = 2500) {
    this.show(message, 'info', duration);
  }
}
