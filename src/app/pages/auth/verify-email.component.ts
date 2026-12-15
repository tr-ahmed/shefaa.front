import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-verify-email',
  standalone: true,
  imports: [CommonModule, RouterLink, MatIconModule],
  template: `
    <div class="max-w-md mx-auto py-12 px-4">
      <div class="card p-8 text-center">
        <div *ngIf="status() === 'loading'">
          <div class="w-12 h-12 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin mx-auto mb-4"></div>
          <h2 class="text-lg font-bold">Verifying your email...</h2>
        </div>

        <div *ngIf="status() === 'success'">
          <div class="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center mb-4">
            <mat-icon class="!text-3xl">verified</mat-icon>
          </div>
          <h2 class="text-xl font-bold text-surface-900 dark:text-white mb-2">Email Verified!</h2>
          <p class="text-sm text-surface-500 mb-6">{{ message() }}</p>
          <a routerLink="/auth/login" class="btn-primary w-full justify-center">Continue to Sign In</a>
        </div>

        <div *ngIf="status() === 'error'">
          <div class="w-14 h-14 rounded-2xl bg-red-100 text-red-600 mx-auto flex items-center justify-center mb-4">
            <mat-icon class="!text-3xl">error_outline</mat-icon>
          </div>
          <h2 class="text-xl font-bold text-surface-900 dark:text-white mb-2">Verification Failed</h2>
          <p class="text-sm text-surface-500 mb-6">{{ message() }}</p>
          <a routerLink="/auth/login" class="btn-secondary w-full justify-center">Back to Login</a>
        </div>
      </div>
    </div>
  `
})
export class VerifyEmailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private auth = inject(AuthService);

  status = signal<'loading' | 'success' | 'error'>('loading');
  message = signal('');

  ngOnInit() {
    const email = this.route.snapshot.queryParamMap.get('email') ?? '';
    const token = this.route.snapshot.queryParamMap.get('token') ?? '';
    if (!email || !token) {
      this.status.set('error');
      this.message.set('Missing verification link parameters.');
      return;
    }
    this.auth.verifyEmail(email, token).subscribe({
      next: res => {
        this.status.set(res.success ? 'success' : 'error');
        this.message.set(res.message || 'Email verified successfully.');
      },
      error: err => {
        this.status.set('error');
        this.message.set(err?.error?.message || 'Invalid or expired verification link.');
      }
    });
  }
}
