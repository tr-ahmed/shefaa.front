import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive, RouterOutlet, Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { TranslateModule } from '@ngx-translate/core';
import { AuthService } from '../../core/services/auth.service';
import { LanguageService } from '../../core/services/language.service';

@Component({
  selector: 'app-public-shell',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive, MatIconModule, MatButtonModule, MatMenuModule, TranslateModule],
  template: `
    <div class="min-h-screen flex flex-col bg-[#F4F7FA] dark:bg-surface-950">
      <!-- Branded Top Header (Shefaa Signature Deep Teal-Ocean) -->
      <header class="sticky top-0 z-40 bg-gradient-to-r from-[#0A4D68] via-[#0B667A] to-[#0D8A82] text-white shadow-md shadow-[#0A4D68]/15">
        <nav class="max-w-7xl mx-auto px-4 lg:px-8 h-16 flex items-center justify-between gap-4">
          <a routerLink="/" class="flex items-center gap-2.5 group">
            <div class="w-9 h-9 rounded-xl bg-white/15 backdrop-blur-sm border border-white/25 flex items-center justify-center text-white shadow-sm group-hover:bg-white/25 transition-all duration-200">
              <mat-icon class="text-lg">medical_services</mat-icon>
            </div>
            <div class="leading-tight">
              <div class="font-extrabold text-white text-lg tracking-tight">{{ 'APP_NAME' | translate }}</div>
              <div class="text-[10px] tracking-wider text-teal-100/85 font-medium hidden sm:block">{{ 'APP_TAGLINE' | translate }}</div>
            </div>
          </a>

          <div class="hidden md:flex items-center gap-1">
            <a routerLink="/" routerLinkActive="!bg-white/18 !text-white font-bold" [routerLinkActiveOptions]="{exact:true}"
               class="px-3.5 py-2 rounded-xl text-sm font-medium text-white/85 hover:text-white hover:bg-white/10 transition-all duration-150">{{ 'NAV.HOME' | translate }}</a>
            <a routerLink="/doctors" routerLinkActive="!bg-white/18 !text-white font-bold"
               class="px-3.5 py-2 rounded-xl text-sm font-medium text-white/85 hover:text-white hover:bg-white/10 transition-all duration-150">{{ 'NAV.DOCTORS' | translate }}</a>
            <a routerLink="/clinics" routerLinkActive="!bg-white/18 !text-white font-bold"
               class="px-3.5 py-2 rounded-xl text-sm font-medium text-white/85 hover:text-white hover:bg-white/10 transition-all duration-150">{{ 'NAV.CLINICS' | translate }}</a>
            <a routerLink="/pricing" routerLinkActive="!bg-white/18 !text-white font-bold"
               class="px-3.5 py-2 rounded-xl text-sm font-medium text-white/85 hover:text-white hover:bg-white/10 transition-all duration-150">{{ 'NAV.PRICING' | translate }}</a>
          </div>

          <div class="flex items-center gap-2">
            <button mat-icon-button class="!rounded-xl !text-white/90 hover:!bg-white/10" [matMenuTriggerFor]="langMenu">
              <mat-icon>translate</mat-icon>
            </button>
            <mat-menu #langMenu="matMenu">
              <button mat-menu-item (click)="lang.setLanguage('en')" class="!rounded-lg">{{ 'LANG.ENGLISH' | translate }}</button>
              <button mat-menu-item (click)="lang.setLanguage('ar')" class="!rounded-lg">{{ 'LANG.ARABIC' | translate }}</button>
            </mat-menu>

            <ng-container *ngIf="!auth.isAuthenticated()">
              <a routerLink="/auth/login" class="hidden sm:inline-flex items-center px-3.5 py-2 rounded-xl text-sm font-semibold text-white/90 hover:text-white hover:bg-white/10 transition-colors">{{ 'NAV.LOGIN' | translate }}</a>
              <a routerLink="/auth/register" class="hidden sm:inline-flex items-center px-4 py-2 rounded-xl text-sm font-bold bg-white text-[#0A4D68] hover:bg-teal-50 shadow-sm transition-all">{{ 'NAV.REGISTER' | translate }}</a>
            </ng-container>
            <ng-container *ngIf="auth.isAuthenticated()">
              <button mat-button [matMenuTriggerFor]="userMenu" class="!flex items-center gap-2 !rounded-xl !normal-case !text-white hover:!bg-white/10">
                <div class="w-8 h-8 rounded-xl bg-white/20 border border-white/30 text-white flex items-center justify-center text-xs font-bold">
                  {{ initials() }}
                </div>
                <span class="hidden sm:inline text-sm font-medium text-white">{{ auth.user()?.fullName }}</span>
              </button>
              <mat-menu #userMenu="matMenu">
                <button mat-menu-item (click)="goDashboard()" class="!rounded-lg">
                  <mat-icon>space_dashboard</mat-icon><span>{{ 'NAV.DASHBOARD' | translate }}</span>
                </button>
                <div class="divider my-1"></div>
                <button mat-menu-item (click)="auth.logout()" class="!rounded-lg !text-red-600">
                  <mat-icon>logout</mat-icon><span>{{ 'NAV.LOGOUT' | translate }}</span>
                </button>
              </mat-menu>
            </ng-container>

            <!-- Mobile Menu Toggle -->
            <button type="button" (click)="mobileMenuOpen.set(!mobileMenuOpen())"
                    class="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl text-white hover:bg-white/15 transition-colors"
                    [attr.aria-expanded]="mobileMenuOpen()">
              <mat-icon>{{ mobileMenuOpen() ? 'close' : 'menu' }}</mat-icon>
            </button>
          </div>
        </nav>

        <!-- Mobile Dropdown Nav -->
        <div *ngIf="mobileMenuOpen()" class="md:hidden border-t border-white/15 bg-[#0A4D68] px-4 py-4 space-y-2 shadow-lg">
          <a routerLink="/" (click)="mobileMenuOpen.set(false)" routerLinkActive="!bg-white/15 !text-white" [routerLinkActiveOptions]="{exact:true}"
             class="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold text-white/90 hover:bg-white/10">
            <mat-icon class="text-lg opacity-80">home</mat-icon>
            {{ 'NAV.HOME' | translate }}
          </a>
          <a routerLink="/doctors" (click)="mobileMenuOpen.set(false)" routerLinkActive="!bg-white/15 !text-white"
             class="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold text-white/90 hover:bg-white/10">
            <mat-icon class="text-lg opacity-80">medical_services</mat-icon>
            {{ 'NAV.DOCTORS' | translate }}
          </a>
          <a routerLink="/clinics" (click)="mobileMenuOpen.set(false)" routerLinkActive="!bg-white/15 !text-white"
             class="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold text-white/90 hover:bg-white/10">
            <mat-icon class="text-lg opacity-80">local_hospital</mat-icon>
            {{ 'NAV.CLINICS' | translate }}
          </a>
          <a routerLink="/pricing" (click)="mobileMenuOpen.set(false)" routerLinkActive="!bg-white/15 !text-white"
             class="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold text-white/90 hover:bg-white/10">
            <mat-icon class="text-lg opacity-80">workspace_premium</mat-icon>
            {{ 'NAV.PRICING' | translate }}
          </a>
          <div *ngIf="!auth.isAuthenticated()" class="pt-3 mt-2 border-t border-white/15 grid grid-cols-2 gap-2.5">
            <a routerLink="/auth/login" (click)="mobileMenuOpen.set(false)" class="inline-flex justify-center py-2.5 rounded-xl border border-white/30 text-white text-sm font-semibold">{{ 'NAV.LOGIN' | translate }}</a>
            <a routerLink="/auth/register" (click)="mobileMenuOpen.set(false)" class="inline-flex justify-center py-2.5 rounded-xl bg-white text-[#0A4D68] text-sm font-bold">{{ 'NAV.REGISTER' | translate }}</a>
          </div>
        </div>
      </header>

      <!-- Content -->
      <main class="flex-1">
        <router-outlet></router-outlet>
      </main>

      <!-- Footer -->
      <footer class="border-t border-surface-100 dark:border-surface-800 bg-surface-50 dark:bg-surface-900 mt-16">
        <div class="max-w-7xl mx-auto px-4 lg:px-8 py-10">
          <div class="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div class="flex items-center gap-2.5 mb-4">
                <div class="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white shadow-sm">
                  <mat-icon class="text-base">medical_services</mat-icon>
                </div>
                <span class="font-bold text-surface-900 dark:text-white">{{ 'APP_NAME' | translate }}</span>
              </div>
              <p class="text-sm text-surface-500 dark:text-surface-400 leading-relaxed">{{ 'HOME.HERO_SUBTITLE' | translate }}</p>
            </div>
            <div>
              <h4 class="font-semibold text-surface-900 dark:text-white mb-3 text-sm">{{ 'NAV.DOCTORS' | translate }}</h4>
              <div class="space-y-2">
                <a routerLink="/doctors" class="block text-sm text-surface-500 hover:text-primary-600 dark:text-surface-400 dark:hover:text-primary-400 transition-colors">{{ 'HOME.VIEW_ALL_DOCTORS' | translate }}</a>
                <a routerLink="/clinics" class="block text-sm text-surface-500 hover:text-primary-600 dark:text-surface-400 dark:hover:text-primary-400 transition-colors">{{ 'NAV.CLINICS' | translate }}</a>
              </div>
            </div>
            <div>
              <h4 class="font-semibold text-surface-900 dark:text-white mb-3 text-sm">{{ 'APP_NAME' | translate }}</h4>
              <div class="space-y-2">
                <a class="block text-sm text-surface-500 hover:text-primary-600 dark:text-surface-400 dark:hover:text-primary-400 transition-colors cursor-pointer">{{ 'FOOTER.PRIVACY' | translate }}</a>
                <a class="block text-sm text-surface-500 hover:text-primary-600 dark:text-surface-400 dark:hover:text-primary-400 transition-colors cursor-pointer">{{ 'FOOTER.TERMS' | translate }}</a>
              </div>
            </div>
            <div>
              <h4 class="font-semibold text-surface-900 dark:text-white mb-3 text-sm">{{ 'FOOTER.CONTACT' | translate }}</h4>
              <div class="space-y-2 text-sm text-surface-500 dark:text-surface-400">
                <div class="flex items-center gap-2"><mat-icon class="text-base text-surface-400">location_on</mat-icon> Cairo, Egypt</div>
                <div class="flex items-center gap-2"><mat-icon class="text-base text-surface-400">email</mat-icon> info&#64;shefaa.com</div>
              </div>
            </div>
          </div>
          <div class="divider"></div>
          <div class="flex flex-col md:flex-row items-center justify-between gap-3 text-sm text-surface-400 dark:text-surface-500 pt-6">
            <span>© 2026 {{ 'APP_NAME' | translate }}. Cairo University Diploma Project.</span>
            <div class="flex items-center gap-4">
              <a class="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">{{ 'FOOTER.PRIVACY' | translate }}</a>
              <a class="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">{{ 'FOOTER.TERMS' | translate }}</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  `
})
export class PublicShellComponent {
  auth = inject(AuthService);
  lang = inject(LanguageService);
  router = inject(Router);
  mobileMenuOpen = signal(false);

  initials = computed(() => {
    const u = this.auth.user();
    if (!u) return '?';
    return ((u.firstName?.[0] || '') + (u.lastName?.[0] || '')).toUpperCase();
  });

  goDashboard() { this.auth.redirectByRole(); }
}
