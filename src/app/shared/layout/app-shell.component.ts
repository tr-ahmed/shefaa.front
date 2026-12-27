import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs/operators';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { TranslateModule } from '@ngx-translate/core';
import { AuthService } from '../../core/services/auth.service';
import { LanguageService } from '../../core/services/language.service';
import { ThemeService } from '../../core/services/theme.service';
import { NotificationBellComponent } from '../components/notification-bell.component';

interface NavItem {
  label: string;
  icon: string;
  route: string;
  roles?: string[];
  group?: 'main' | 'manage';
}

@Component({
  selector: 'app-app-shell',
  standalone: true,
  imports: [
    CommonModule, RouterOutlet, RouterLink, RouterLinkActive,
    MatIconModule, MatButtonModule, MatMenuModule, MatTooltipModule,
    TranslateModule, NotificationBellComponent
  ],
  template: `
    <div class="min-h-screen flex bg-[#F6F9FC] dark:bg-[#070D17] text-surface-900 dark:text-surface-50 transition-colors">

      <!-- ══════════════════════ DESKTOP SIDEBAR ══════════════════════ -->
      <aside class="hidden lg:flex flex-col w-[272px] bg-white dark:bg-surface-900/95 border-e border-surface-200/70 dark:border-surface-800/90 sticky top-0 h-screen z-30 shrink-0">

        <!-- Minimalist Brand Header -->
        <div class="px-5 pt-5 pb-4 flex items-center justify-between gap-3">
          <a routerLink="/" class="flex items-center gap-3 group min-w-0">
            <div class="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#0B1F2E] via-[#0A4D68] to-[#0D9488] flex items-center justify-center text-white shadow-[0_6px_16px_-4px_rgba(13,148,136,0.45)] group-hover:scale-105 transition-transform shrink-0">
              <mat-icon class="!text-[20px]">medical_services</mat-icon>
            </div>
            <div class="min-w-0 leading-tight">
              <div class="font-black text-surface-900 dark:text-white text-base tracking-tight truncate">{{ 'APP_NAME' | translate }}</div>
              <div class="inline-flex items-center gap-1.5 mt-0.5">
                <span class="w-1.5 h-1.5 rounded-full bg-[#0D9488]"></span>
                <span class="text-[11px] font-semibold text-surface-500 dark:text-surface-400 truncate">{{ roleLabel() | translate }}</span>
              </div>
            </div>
          </a>
        </div>

        <!-- Quick Role Primary Action Pill -->
        <div class="px-4 pb-3" *ngIf="quickAction() as qa">
          <a [routerLink]="qa.route"
             class="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-2xl bg-[#0B1F2E] hover:bg-[#0A4D68] dark:bg-[#0D9488] dark:hover:bg-[#0F766E] text-white text-xs font-bold shadow-[0_8px_20px_-8px_rgba(11,31,46,0.5)] active:scale-[0.98] transition-all">
            <mat-icon class="!text-[17px] !w-[17px] !h-[17px]">{{ qa.icon }}</mat-icon>
            <span>{{ qa.label | translate }}</span>
          </a>
        </div>

        <!-- Grouped Navigation Links -->
        <nav class="flex-1 overflow-y-auto px-3 py-2 space-y-5">
          <div class="space-y-1">
            <a *ngFor="let item of mainNav(); trackBy: trackNav"
               [routerLink]="item.route"
               routerLinkActive="nav-active"
               [routerLinkActiveOptions]="{exact: item.route === baseRoute()}"
               class="nav-item group relative flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-[13.5px] font-semibold text-surface-600 dark:text-surface-400 hover:bg-surface-100/80 dark:hover:bg-surface-800/70 hover:text-surface-900 dark:hover:text-white transition-all">
              <mat-icon class="nav-icon !text-[20px] !w-5 !h-5 text-surface-400 dark:text-surface-500 group-hover:text-[#0D9488] transition-colors">{{ item.icon }}</mat-icon>
              <span class="truncate">{{ item.label | translate }}</span>
            </a>
          </div>

          <div *ngIf="manageNav().length > 0" class="space-y-1">
            <div class="px-3.5 pb-1 text-[10px] font-extrabold uppercase tracking-widest text-surface-400 dark:text-surface-500">
              {{ lang.currentLang() === 'ar' ? 'الإدارة والأدوات' : 'Management' }}
            </div>
            <a *ngFor="let item of manageNav(); trackBy: trackNav"
               [routerLink]="item.route"
               routerLinkActive="nav-active"
               [routerLinkActiveOptions]="{exact: item.route === baseRoute()}"
               class="nav-item group relative flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-[13.5px] font-semibold text-surface-600 dark:text-surface-400 hover:bg-surface-100/80 dark:hover:bg-surface-800/70 hover:text-surface-900 dark:hover:text-white transition-all">
              <mat-icon class="nav-icon !text-[20px] !w-5 !h-5 text-surface-400 dark:text-surface-500 group-hover:text-[#0D9488] transition-colors">{{ item.icon }}</mat-icon>
              <span class="truncate">{{ item.label | translate }}</span>
            </a>
          </div>
        </nav>

        <!-- Clean User Footer Card -->
        <div class="p-3.5 border-t border-surface-100 dark:border-surface-800/80">
          <button type="button" [matMenuTriggerFor]="userMenu"
                  class="w-full flex items-center gap-3 p-2.5 rounded-2xl bg-surface-50/90 dark:bg-surface-800/60 hover:bg-surface-100 dark:hover:bg-surface-800 border border-surface-200/60 dark:border-surface-700/60 transition-all text-start">
            <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0A4D68] to-[#0D9488] text-white flex items-center justify-center text-xs font-extrabold shadow-sm shrink-0">
              {{ initials() }}
            </div>
            <div class="flex-1 min-w-0">
              <div class="text-xs font-bold text-surface-900 dark:text-white truncate">{{ auth.user()?.fullName }}</div>
              <div class="text-[11px] text-surface-500 dark:text-surface-400 truncate">{{ auth.user()?.email }}</div>
            </div>
            <mat-icon class="!text-lg text-surface-400 shrink-0">unfold_more</mat-icon>
          </button>

          <mat-menu #userMenu="matMenu" class="!rounded-2xl">
            <button *ngIf="auth.hasAnyRole('Patient', 'Doctor')" mat-menu-item (click)="goProfile()" class="!rounded-xl">
              <mat-icon>person_outline</mat-icon><span>{{ 'NAV.PROFILE' | translate }}</span>
            </button>
            <button mat-menu-item (click)="lang.toggle()" class="!rounded-xl">
              <mat-icon>translate</mat-icon><span>{{ lang.currentLang() === 'en' ? 'العربية' : 'English' }}</span>
            </button>
            <button mat-menu-item (click)="theme.toggle()" class="!rounded-xl">
              <mat-icon>{{ theme.isDark() ? 'light_mode' : 'dark_mode' }}</mat-icon>
              <span>{{ (theme.isDark() ? 'LIGHT_MODE' : 'DARK_MODE') | translate }}</span>
            </button>
            <div class="divider my-1"></div>
            <button mat-menu-item (click)="auth.logout()" class="!rounded-xl !text-red-600 dark:!text-red-400">
              <mat-icon>logout</mat-icon><span>{{ 'NAV.LOGOUT' | translate }}</span>
            </button>
          </mat-menu>
        </div>
      </aside>

      <!-- ══════════════════════ MAIN WORKSPACE ══════════════════════ -->
      <div class="flex-1 min-w-0 flex flex-col">

        <!-- Native Mobile App Bar (<lg) / Calm Frosted Topbar (lg+) -->
        <header class="sticky top-0 z-20 h-14 lg:h-16 bg-white/90 dark:bg-surface-900/90 backdrop-blur-xl border-b border-surface-200/70 dark:border-surface-800/80 px-3.5 sm:px-5 lg:px-8 flex items-center justify-between gap-3">

          <!-- Start: Mobile Active Page Context / Desktop Role Pill -->
          <div class="flex items-center gap-2.5 min-w-0">
            <a routerLink="/" class="lg:hidden w-9 h-9 rounded-xl bg-gradient-to-br from-[#0B1F2E] to-[#0D9488] text-white flex items-center justify-center shadow-sm shrink-0">
              <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">medical_services</mat-icon>
            </a>
            <div class="lg:hidden min-w-0 leading-tight">
              <div class="font-extrabold text-surface-900 dark:text-white text-sm truncate">
                {{ activeNavLabel() | translate }}
              </div>
              <div class="text-[10px] font-semibold text-[#0D9488] dark:text-teal-400 truncate">
                {{ roleLabel() | translate }}
              </div>
            </div>

            <!-- Desktop Workspace Indicator -->
            <div class="hidden lg:flex items-center gap-2.5">
              <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-100 dark:bg-surface-800 text-xs font-bold text-surface-600 dark:text-surface-300">
                <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
                {{ roleLabel() | translate }}
              </span>
              <span class="text-xs text-surface-400 dark:text-surface-500 font-medium">{{ todayChip() }}</span>
            </div>
          </div>

          <!-- End: Utility Actions -->
          <div class="flex items-center gap-1.5 sm:gap-2">
            <!-- Language Pill (Desktop) -->
            <button type="button" (click)="lang.toggle()"
                    [matTooltip]="lang.currentLang() === 'en' ? 'العربية' : 'English'"
                    class="hidden sm:inline-flex h-9 px-3 rounded-xl bg-surface-100/80 dark:bg-surface-800 hover:bg-surface-200/70 dark:hover:bg-surface-700 text-surface-700 dark:text-surface-200 text-xs font-bold items-center gap-1.5 transition-colors">
              <mat-icon class="!text-[16px] !w-4 !h-4 text-[#0D9488]">translate</mat-icon>
              <span>{{ lang.currentLang() === 'en' ? 'عربي' : 'EN' }}</span>
            </button>

            <!-- Theme Toggle (Desktop) -->
            <button type="button" (click)="theme.toggle()"
                    [matTooltip]="(theme.isDark() ? 'LIGHT_MODE' : 'DARK_MODE') | translate"
                    class="hidden sm:inline-flex w-9 h-9 rounded-xl bg-surface-100/80 dark:bg-surface-800 hover:bg-surface-200/70 dark:hover:bg-surface-700 text-surface-600 dark:text-surface-300 items-center justify-center transition-colors">
              <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">{{ theme.isDark() ? 'light_mode' : 'dark_mode' }}</mat-icon>
            </button>

            <!-- Notifications -->
            <app-notification-bell></app-notification-bell>

            <!-- Mobile Quick Account Sheet Trigger -->
            <button type="button" (click)="mobileSheetOpen.set(true)" aria-label="Account & Menu"
                    class="lg:hidden w-9 h-9 rounded-xl bg-gradient-to-br from-[#0B1F2E] to-[#0D9488] text-white flex items-center justify-center text-xs font-extrabold shadow-sm active:scale-95 transition-transform">
              {{ initials() }}
            </button>
          </div>
        </header>

        <!-- ══════════════════════ PAGE CONTENT ══════════════════════ -->
        <main class="flex-1 px-3.5 sm:px-6 lg:px-8 pt-4 pb-28 lg:py-7 max-w-[1440px] w-full mx-auto animate-fade-in">
          <router-outlet></router-outlet>
        </main>

        <!-- ══════════════════════ NATIVE MOBILE BOTTOM DOCK (WITH CENTER FAB) ══════════════════════ -->
        <nav class="lg:hidden fixed bottom-2.5 inset-x-3 z-30 bg-white/95 dark:bg-surface-900/95 backdrop-blur-xl border border-surface-200/80 dark:border-surface-800 rounded-[22px] shadow-[0_12px_32px_-8px_rgba(11,31,46,0.28)] px-1.5 pt-1.5 pb-[max(0.4rem,env(safe-area-inset-bottom))]">
          <div class="grid grid-cols-5 items-end gap-0.5">
            <!-- First 2 Tabs -->
            <a *ngFor="let item of dockLeft(); trackBy: trackNav"
               [routerLink]="item.route"
               routerLinkActive="!text-[#0D9488] dark:!text-teal-300 font-bold"
               [routerLinkActiveOptions]="{exact: item.route === baseRoute()}"
               class="flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-xl text-surface-500 dark:text-surface-400 transition-colors min-w-0">
              <mat-icon class="!text-[21px] !w-[21px] !h-[21px]">{{ item.icon }}</mat-icon>
              <span class="text-[10px] leading-tight truncate max-w-full">{{ item.label | translate }}</span>
            </a>

            <!-- Elevated Center Primary Action FAB -->
            <div class="flex flex-col items-center justify-center -mt-6">
              <a *ngIf="quickAction() as qa"
                 [routerLink]="qa.route"
                 class="w-13 h-13 p-3 rounded-2xl bg-gradient-to-br from-[#0B1F2E] via-[#0A4D68] to-[#0D9488] text-white shadow-[0_10px_24px_-6px_rgba(13,148,136,0.65)] ring-4 ring-white dark:ring-surface-900 flex items-center justify-center active:scale-90 transition-transform">
                <mat-icon class="!text-[24px] !w-6 !h-6">{{ qa.icon }}</mat-icon>
              </a>
              <span *ngIf="quickAction() as qa" class="text-[10px] font-bold text-[#0A4D68] dark:text-teal-300 mt-1 truncate max-w-full">
                {{ qa.label | translate }}
              </span>
            </div>

            <!-- 3rd Tab -->
            <a *ngIf="dockRight() as rightItem"
               [routerLink]="rightItem.route"
               routerLinkActive="!text-[#0D9488] dark:!text-teal-300 font-bold"
               [routerLinkActiveOptions]="{exact: rightItem.route === baseRoute()}"
               class="flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-xl text-surface-500 dark:text-surface-400 transition-colors min-w-0">
              <mat-icon class="!text-[21px] !w-[21px] !h-[21px]">{{ rightItem.icon }}</mat-icon>
              <span class="text-[10px] leading-tight truncate max-w-full">{{ rightItem.label | translate }}</span>
            </a>
            <div *ngIf="!dockRight()"></div>

            <!-- More / App Launcher Bottom Sheet Trigger -->
            <button type="button"
                    (click)="mobileSheetOpen.set(true)"
                    class="flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-xl transition-colors min-w-0"
                    [ngClass]="mobileSheetOpen() ? 'text-[#0D9488] font-bold' : 'text-surface-500 dark:text-surface-400'">
              <mat-icon class="!text-[21px] !w-[21px] !h-[21px]">grid_view</mat-icon>
              <span class="text-[10px] leading-tight truncate max-w-full">{{ lang.currentLang() === 'ar' ? 'القائمة' : 'Menu' }}</span>
            </button>
          </div>
        </nav>

        <!-- ══════════════════════ NATIVE MOBILE BOTTOM SHEET (ALL ROLE TOOLS) ══════════════════════ -->
        <div *ngIf="mobileSheetOpen()" class="lg:hidden fixed inset-0 z-50 flex flex-col justify-end">
          <div class="absolute inset-0 bg-[#0B1F2E]/50 backdrop-blur-sm" (click)="mobileSheetOpen.set(false)"></div>

          <div class="relative z-10 bg-white dark:bg-surface-900 rounded-t-[28px] shadow-2xl border-t border-surface-200/80 dark:border-surface-800 max-h-[85vh] flex flex-col animate-sheet-up"
               (click)="$event.stopPropagation()">
            <!-- Tactile Drag Handle -->
            <div class="pt-3 pb-1 flex justify-center" (click)="mobileSheetOpen.set(false)">
              <div class="w-11 h-1.5 rounded-full bg-surface-200 dark:bg-surface-700"></div>
            </div>

            <!-- User Profile Banner -->
            <div class="px-5 py-3 flex items-center justify-between gap-3 border-b border-surface-100 dark:border-surface-800">
              <div class="flex items-center gap-3 min-w-0">
                <div class="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#0B1F2E] to-[#0D9488] text-white flex items-center justify-center font-extrabold text-sm shadow-sm shrink-0">
                  {{ initials() }}
                </div>
                <div class="min-w-0">
                  <div class="font-extrabold text-sm text-surface-900 dark:text-white truncate">{{ auth.user()?.fullName }}</div>
                  <div class="text-xs text-[#0D9488] dark:text-teal-400 font-semibold truncate">{{ roleLabel() | translate }}</div>
                </div>
              </div>
              <button type="button" (click)="mobileSheetOpen.set(false)"
                      class="w-9 h-9 rounded-xl bg-surface-100 dark:bg-surface-800 text-surface-500 flex items-center justify-center shrink-0">
                <mat-icon class="!text-lg">close</mat-icon>
              </button>
            </div>

            <!-- 3-Column App Launcher Grid (One-Thumb Reachable) -->
            <div class="p-4 overflow-y-auto space-y-4">
              <div class="grid grid-cols-3 gap-2.5">
                <a *ngFor="let item of visibleNav(); trackBy: trackNav"
                   [routerLink]="item.route"
                   routerLinkActive="!bg-[#eef9fa] !border-[#0D9488]/40 !text-[#0A4D68] dark:!bg-teal-950/60 dark:!text-teal-300"
                   [routerLinkActiveOptions]="{exact: item.route === baseRoute()}"
                   (click)="mobileSheetOpen.set(false)"
                   class="flex flex-col items-center justify-center text-center gap-2 p-3.5 rounded-2xl bg-surface-50/90 dark:bg-surface-800/60 border border-surface-200/70 dark:border-surface-700/70 text-surface-700 dark:text-surface-200 active:scale-95 transition-all">
                  <div class="w-10 h-10 rounded-xl bg-white dark:bg-surface-900 shadow-sm border border-surface-100 dark:border-surface-700 flex items-center justify-center text-[#0D9488]">
                    <mat-icon class="!text-[20px]">{{ item.icon }}</mat-icon>
                  </div>
                  <span class="text-[11px] font-bold leading-tight line-clamp-2">{{ item.label | translate }}</span>
                </a>
              </div>

              <!-- Quick Preferences & Logout Row -->
              <div class="grid grid-cols-3 gap-2 pt-2 border-t border-surface-100 dark:border-surface-800">
                <button type="button" (click)="lang.toggle()"
                        class="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-2xl bg-surface-100 dark:bg-surface-800 text-surface-700 dark:text-surface-200 text-xs font-bold active:scale-95 transition-all">
                  <mat-icon class="!text-[17px] text-[#0D9488]">translate</mat-icon>
                  <span>{{ lang.currentLang() === 'en' ? 'العربية' : 'English' }}</span>
                </button>
                <button type="button" (click)="theme.toggle()"
                        class="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-2xl bg-surface-100 dark:bg-surface-800 text-surface-700 dark:text-surface-200 text-xs font-bold active:scale-95 transition-all">
                  <mat-icon class="!text-[17px] text-amber-500">{{ theme.isDark() ? 'light_mode' : 'dark_mode' }}</mat-icon>
                  <span>{{ (theme.isDark() ? 'LIGHT_MODE' : 'DARK_MODE') | translate }}</span>
                </button>
                <button type="button" (click)="mobileSheetOpen.set(false); auth.logout()"
                        class="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-2xl bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 text-xs font-bold active:scale-95 transition-all">
                  <mat-icon class="!text-[17px]">logout</mat-icon>
                  <span>{{ 'NAV.LOGOUT' | translate }}</span>
                </button>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  `,
  styles: [`
    .nav-active {
      background-color: #eef9fa;
      color: #0A4D68 !important;
      font-weight: 700;
    }
    .nav-active .nav-icon {
      color: #0D9488 !important;
    }
    :host-context(.dark) .nav-active {
      background-color: rgba(13, 148, 136, 0.16);
      color: #5eead4 !important;
    }
    :host-context(.dark) .nav-active .nav-icon {
      color: #2dd4bf !important;
    }
  `]
})
export class AppShellComponent {
  auth = inject(AuthService);
  lang = inject(LanguageService);
  theme = inject(ThemeService);
  router = inject(Router);

  mobileSheetOpen = signal(false);
  currentUrl = signal(this.router.url);

  constructor() {
    this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe(e => this.currentUrl.set(e.urlAfterRedirects));
  }

  private allNav: NavItem[] = [
    { label: 'NAV.DASHBOARD', icon: 'space_dashboard', route: '/patient/dashboard', roles: ['Patient'], group: 'main' },
    { label: 'NAV.APPOINTMENTS', icon: 'calendar_today', route: '/patient/appointments', roles: ['Patient'], group: 'main' },
    { label: 'NAV.BOOK_NOW', icon: 'add_circle_outline', route: '/patient/book', roles: ['Patient'], group: 'main' },
    { label: 'NAV.DOCTORS', icon: 'stethoscope', route: '/doctors', roles: ['Patient'], group: 'main' },
    { label: 'NAV.MY_PRESCRIPTIONS', icon: 'description', route: '/patient/medical-records', roles: ['Patient'], group: 'manage' },
    { label: 'NAV.PROFILE', icon: 'person', route: '/patient/profile', roles: ['Patient'], group: 'manage' },

    { label: 'NAV.DASHBOARD', icon: 'space_dashboard', route: '/doctor/dashboard', roles: ['Doctor'], group: 'main' },
    { label: 'NAV.APPOINTMENTS', icon: 'calendar_today', route: '/doctor/appointments', roles: ['Doctor'], group: 'main' },
    { label: 'NAV.QUEUE', icon: 'groups', route: '/doctor/queue', roles: ['Doctor'], group: 'main' },
    { label: 'NAV.MY_PATIENTS', icon: 'people', route: '/doctor/patients', roles: ['Doctor'], group: 'main' },
    { label: 'NAV.SCHEDULE', icon: 'schedule', route: '/doctor/schedule', roles: ['Doctor'], group: 'manage' },
    { label: 'NAV.TIME_OFF', icon: 'event_busy', route: '/doctor/time-off', roles: ['Doctor'], group: 'manage' },
    { label: 'NAV.PATIENT_RECORDS', icon: 'folder_open', route: '/doctor/records', roles: ['Doctor'], group: 'manage' },
    { label: 'NAV.PROFILE', icon: 'person', route: '/doctor/profile', roles: ['Doctor'], group: 'manage' },

    { label: 'NAV.DASHBOARD', icon: 'space_dashboard', route: '/admin/dashboard', roles: ['SystemAdmin'], group: 'main' },
    { label: 'NAV.DASHBOARD', icon: 'space_dashboard', route: '/admin/clinic-dashboard', roles: ['ClinicAdmin'], group: 'main' },
    { label: 'NAV.APPOINTMENTS', icon: 'calendar_today', route: '/admin/appointments', roles: ['SystemAdmin', 'ClinicAdmin', 'ClinicStaff'], group: 'main' },
    { label: 'NAV.QUEUE', icon: 'groups', route: '/admin/queue', roles: ['SystemAdmin', 'ClinicAdmin', 'ClinicStaff'], group: 'main' },
    { label: 'NAV.CLINICS', icon: 'local_hospital', route: '/admin/clinics', roles: ['SystemAdmin', 'ClinicAdmin'], group: 'manage' },
    { label: 'NAV.DOCTORS', icon: 'stethoscope', route: '/admin/doctors', roles: ['SystemAdmin', 'ClinicAdmin'], group: 'manage' },
    { label: 'NAV.CLINIC_DOCTORS', icon: 'assignment_ind', route: '/admin/clinic-doctors', roles: ['ClinicAdmin'], group: 'manage' },
    { label: 'NAV.CLINIC_STAFF', icon: 'group', route: '/admin/staff', roles: ['ClinicAdmin'], group: 'manage' },
    { label: 'NAV.SPECIALTIES', icon: 'category', route: '/admin/specialties', roles: ['SystemAdmin'], group: 'manage' },
    { label: 'NAV.APPROVALS', icon: 'fact_check', route: '/admin/approvals', roles: ['SystemAdmin'], group: 'manage' },
    { label: 'NAV.REPORTS', icon: 'analytics', route: '/admin/reports', roles: ['SystemAdmin', 'ClinicAdmin'], group: 'manage' },
    { label: 'NAV.AUDIT_LOGS', icon: 'policy', route: '/admin/audit-logs', roles: ['SystemAdmin', 'ClinicAdmin'], group: 'manage' },
    { label: 'NAV.USERS', icon: 'manage_accounts', route: '/admin/users', roles: ['SystemAdmin'], group: 'manage' }
  ];

  visibleNav = computed(() => {
    const roles = this.auth.roles();
    const prefix = this.baseRoute().split('/')[1];
    return this.allNav.filter(n => {
      const roleMatch = n.roles?.some(r => roles.includes(r));
      if (!roleMatch) return false;
      const itemPrefix = n.route.split('/')[1];
      if (itemPrefix === 'admin' || itemPrefix === 'doctor' || itemPrefix === 'patient') {
        return itemPrefix === prefix;
      }
      return true;
    });
  });

  mainNav = computed(() => this.visibleNav().filter(n => n.group === 'main'));
  manageNav = computed(() => this.visibleNav().filter(n => n.group !== 'main'));

  quickAction = computed(() => {
    const roles = this.auth.roles();
    if (roles.includes('Patient')) return { label: 'NAV.BOOK_NOW', icon: 'add', route: '/patient/book' };
    if (roles.includes('Doctor')) return { label: 'NAV.QUEUE', icon: 'groups', route: '/doctor/queue' };
    if (roles.includes('ClinicStaff')) return { label: 'NAV.QUEUE', icon: 'groups', route: '/admin/queue' };
    if (roles.includes('ClinicAdmin') || roles.includes('SystemAdmin')) return { label: 'NAV.APPOINTMENTS', icon: 'calendar_today', route: '/admin/appointments' };
    return null;
  });

  // Dock tabs excluding the elevated center quickAction route so no tab is duplicated
  private dockCandidates = computed(() => {
    const qaRoute = this.quickAction()?.route;
    return this.visibleNav().filter(n => n.route !== qaRoute);
  });

  dockLeft = computed(() => this.dockCandidates().slice(0, 2));
  dockRight = computed(() => this.dockCandidates()[2] ?? null);

  activeNavLabel = computed(() => {
    const url = this.currentUrl().split('?')[0];
    const match = this.visibleNav().find(n => url === n.route || url.startsWith(n.route + '/'));
    return match?.label ?? 'NAV.DASHBOARD';
  });

  baseRoute = computed(() => {
    const roles = this.auth.roles();
    if (roles.includes('SystemAdmin')) return '/admin/dashboard';
    if (roles.includes('ClinicAdmin')) return '/admin/clinic-dashboard';
    if (roles.includes('ClinicStaff')) return '/admin/appointments';
    if (roles.includes('Doctor')) return '/doctor/dashboard';
    if (roles.includes('Patient')) return '/patient/dashboard';
    return '/';
  });

  todayChip = computed(() => {
    const loc = this.lang.currentLang() === 'ar' ? 'ar-EG' : 'en-US';
    return new Date().toLocaleDateString(loc, { weekday: 'short', month: 'short', day: 'numeric' });
  });

  initials = computed(() => {
    const u = this.auth.user();
    if (!u) return '?';
    return ((u.firstName?.[0] || '') + (u.lastName?.[0] || '')).toUpperCase();
  });

  roleLabel = computed(() => {
    const r = this.auth.roles()[0];
    if (!r) return '';
    return `ROLES.${r}`;
  });

  trackNav(_: number, item: NavItem) { return item.route; }

  goProfile() {
    if (this.auth.hasRole('Patient')) this.router.navigate(['/patient/profile']);
    if (this.auth.hasRole('Doctor')) this.router.navigate(['/doctor/profile']);
  }
}
