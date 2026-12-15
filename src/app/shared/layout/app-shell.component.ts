import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive, RouterOutlet, Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { TranslateModule } from '@ngx-translate/core';
import { AuthService } from '../../core/services/auth.service';
import { LanguageService } from '../../core/services/language.service';
import { ThemeService } from '../../core/services/theme.service';
import { NotificationBellComponent } from '../components/notification-bell.component';

interface NavItem { label: string; icon: string; route: string; roles?: string[]; section?: string; }

@Component({
  selector: 'app-app-shell',
  standalone: true,
  imports: [
    CommonModule, RouterOutlet, RouterLink, RouterLinkActive,
    MatIconModule, MatButtonModule, MatMenuModule, MatTooltipModule,
    TranslateModule, NotificationBellComponent
  ],
  template: `
    <div class="min-h-screen flex bg-[#F4F7FA] dark:bg-surface-950 transition-colors">
      <!-- Sidebar -->
      <aside class="hidden lg:flex flex-col w-[264px] bg-white dark:bg-surface-900 border-e border-surface-200/80 dark:border-surface-800 sticky top-0 h-screen z-30 shadow-soft">
        <!-- Branded Logo Header -->
        <a routerLink="/" class="px-5 h-16 flex items-center gap-3 bg-gradient-to-r from-[#0A4D68] via-[#0B667A] to-[#0D8A82] text-white shrink-0">
          <div class="w-9 h-9 rounded-xl bg-white/15 backdrop-blur-sm border border-white/25 flex items-center justify-center text-white shadow-sm">
            <mat-icon class="text-lg">medical_services</mat-icon>
          </div>
          <div class="leading-tight">
            <div class="font-extrabold text-white text-base tracking-tight">{{ 'APP_NAME' | translate }}</div>
            <div class="text-[10px] tracking-wider text-teal-100/85 font-medium">{{ 'APP_TAGLINE' | translate }}</div>
          </div>
        </a>

        <!-- Navigation -->
        <nav class="flex-1 overflow-y-auto py-4 px-3 space-y-0.5">
          <ng-container *ngFor="let item of visibleNav(); trackBy: trackNav">
            <a [routerLink]="item.route"
               routerLinkActive="!bg-primary-50 !text-primary-700 !border-primary-200 dark:!bg-primary-950/50 dark:!text-primary-300 dark:!border-primary-800"
               [routerLinkActiveOptions]="{exact: item.route === baseRoute()}"
               class="group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-surface-600 dark:text-surface-400 hover:bg-surface-50 dark:hover:bg-surface-800 hover:text-surface-900 dark:hover:text-surface-200 border border-transparent transition-all duration-150">
              <div class="w-8 h-8 rounded-lg flex items-center justify-center bg-surface-100 dark:bg-surface-800 text-surface-500 dark:text-surface-400 group-hover:bg-primary-50 group-hover:text-primary-600 dark:group-hover:bg-primary-950/50 dark:group-hover:text-primary-400 transition-all duration-150"
                   routerLinkActive="!bg-primary-100 !text-primary-700 dark:!bg-primary-900/40 dark:!text-primary-300">
                <mat-icon class="text-[18px]">{{ item.icon }}</mat-icon>
              </div>
              <span>{{ item.label | translate }}</span>
            </a>
          </ng-container>
        </nav>

        <!-- User -->
        <div class="p-3 border-t border-surface-100 dark:border-surface-800">
          <button mat-button [matMenuTriggerFor]="userMenu" class="!w-full !justify-start !rounded-xl !px-3 !py-2.5 !normal-case group">
            <div class="w-9 h-9 rounded-xl bg-gradient-to-br from-[#0A4D68] to-[#0D9488] text-white flex items-center justify-center text-xs font-bold shadow-sm">
              {{ initials() }}
            </div>
            <div class="flex-1 text-start ms-2 min-w-0">
              <div class="text-sm font-semibold text-surface-900 dark:text-white truncate">{{ auth.user()?.fullName }}</div>
              <div class="text-[11px] text-surface-400 dark:text-surface-500">{{ roleLabel() | translate }}</div>
            </div>
            <mat-icon class="text-surface-400 dark:text-surface-500 text-xl">unfold_more</mat-icon>
          </button>
          <mat-menu #userMenu="matMenu" class="!rounded-xl">
            <button *ngIf="auth.hasAnyRole('Patient', 'Doctor')" mat-menu-item (click)="goProfile()" class="!rounded-lg">
              <mat-icon>person_outline</mat-icon><span>{{ 'NAV.PROFILE' | translate }}</span>
            </button>
            <button mat-menu-item (click)="lang.toggle()" class="!rounded-lg">
              <mat-icon>translate</mat-icon><span>{{ lang.currentLang() === 'en' ? 'العربية' : 'English' }}</span>
            </button>
            <button mat-menu-item (click)="theme.toggle()" class="!rounded-lg">
              <mat-icon>{{ theme.isDark() ? 'light_mode' : 'dark_mode' }}</mat-icon>
              <span>{{ (theme.isDark() ? 'LIGHT_MODE' : 'DARK_MODE') | translate }}</span>
            </button>
            <div class="divider my-1"></div>
            <button mat-menu-item (click)="auth.logout()" class="!rounded-lg !text-red-600 dark:!text-red-400">
              <mat-icon>logout</mat-icon><span>{{ 'NAV.LOGOUT' | translate }}</span>
            </button>
          </mat-menu>
        </div>
      </aside>

      <!-- Main -->
      <div class="flex-1 min-w-0 flex flex-col">
        <!-- Topbar (Branded App Header on Mobile, Clean White on Desktop) -->
        <header class="sticky top-0 z-20 h-14 lg:h-16 flex items-center px-3 sm:px-4 lg:px-6 gap-2 sm:gap-3 bg-gradient-to-r from-[#0A4D68] via-[#0B667A] to-[#0D8A82] text-white shadow-md shadow-[#0A4D68]/15 lg:bg-none lg:bg-white/90 lg:dark:bg-surface-900/90 lg:text-surface-900 lg:dark:text-white lg:backdrop-blur-xl lg:shadow-none lg:border-b lg:border-surface-200/70 lg:dark:border-surface-800">
          <button mat-icon-button class="lg:hidden !rounded-xl !text-white" (click)="mobileOpen.set(!mobileOpen())" aria-label="Menu">
            <mat-icon>menu</mat-icon>
          </button>
          <a routerLink="/" class="lg:hidden flex items-center gap-2 font-extrabold text-white text-base">
            <div class="w-7 h-7 rounded-lg bg-white/15 border border-white/25 flex items-center justify-center">
              <mat-icon class="!text-base !w-4 !h-4">medical_services</mat-icon>
            </div>
            <span>{{ 'APP_NAME' | translate }}</span>
          </a>
          <div class="flex-1"></div>
          <button mat-icon-button class="!rounded-xl !text-white lg:!text-surface-500" (click)="theme.toggle()"
                  [matTooltip]="(theme.isDark() ? 'LIGHT_MODE' : 'DARK_MODE') | translate"
                  [attr.aria-label]="(theme.isDark() ? 'LIGHT_MODE' : 'DARK_MODE') | translate">
            <mat-icon>{{ theme.isDark() ? 'light_mode' : 'dark_mode' }}</mat-icon>
          </button>
          <app-notification-bell class="text-white lg:text-inherit"></app-notification-bell>
          <button mat-icon-button class="!rounded-xl !text-white lg:!text-surface-500" [matMenuTriggerFor]="langMenu"
                  aria-label="Language">
            <mat-icon>translate</mat-icon>
          </button>
          <mat-menu #langMenu="matMenu">
            <button mat-menu-item (click)="lang.setLanguage('en')" class="!rounded-lg">English</button>
            <button mat-menu-item (click)="lang.setLanguage('ar')" class="!rounded-lg">العربية</button>
          </mat-menu>
          <button mat-icon-button class="lg:hidden !rounded-xl" [matMenuTriggerFor]="userMenu" aria-label="User menu">
            <div class="w-8 h-8 rounded-lg bg-white/20 border border-white/30 text-white flex items-center justify-center text-xs font-bold">
              {{ initials() }}
            </div>
          </button>
        </header>

        <!-- Mobile drawer -->
        <div *ngIf="mobileOpen()" class="lg:hidden fixed inset-0 z-50">
          <div class="absolute inset-0 bg-black/30 backdrop-blur-sm" (click)="mobileOpen.set(false)"></div>
          <aside class="absolute inset-y-0 start-0 w-[280px] bg-white dark:bg-surface-900 shadow-2xl overflow-hidden flex flex-col animate-slide-in"
                 (click)="$event.stopPropagation()">
            <div class="flex items-center justify-between gap-3 px-4 h-16 bg-gradient-to-r from-[#0A4D68] to-[#0D8A82] text-white shrink-0">
              <div class="flex items-center gap-2.5">
                <div class="w-9 h-9 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center text-white">
                  <mat-icon class="text-lg">medical_services</mat-icon>
                </div>
                <div class="font-extrabold text-white">{{ 'APP_NAME' | translate }}</div>
              </div>
              <button type="button" (click)="mobileOpen.set(false)" class="w-8 h-8 rounded-lg hover:bg-white/15 flex items-center justify-center">
                <mat-icon class="!text-xl">close</mat-icon>
              </button>
            </div>
            <div class="p-3 space-y-1 flex-1 overflow-y-auto">
            <ng-container *ngFor="let item of visibleNav()">
              <a [routerLink]="item.route" routerLinkActive="!bg-primary-50 !text-primary-700 dark:!bg-primary-950/50 dark:!text-primary-300"
                 (click)="mobileOpen.set(false)"
                 class="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-surface-600 dark:text-surface-400 hover:bg-surface-50 dark:hover:bg-surface-800 transition-all">
                <mat-icon class="text-[18px]">{{ item.icon }}</mat-icon>
                <span>{{ item.label | translate }}</span>
              </a>
            </ng-container>
            <div class="divider my-3"></div>
            <button mat-menu-item (click)="theme.toggle()" class="!flex !w-full !items-center !gap-3 !rounded-xl">
              <mat-icon>{{ theme.isDark() ? 'light_mode' : 'dark_mode' }}</mat-icon>
              <span>{{ (theme.isDark() ? 'LIGHT_MODE' : 'DARK_MODE') | translate }}</span>
            </button>
            <button mat-menu-item (click)="auth.logout()" class="!flex !w-full !items-center !gap-3 !rounded-xl !text-red-600">
              <mat-icon>logout</mat-icon><span>{{ 'NAV.LOGOUT' | translate }}</span>
            </button>
            </div>
          </aside>
        </div>

        <!-- Content (Extra bottom padding on mobile for Fixed Bottom Nav) -->
        <main class="flex-1 px-3 sm:px-5 lg:px-8 pt-4 pb-24 lg:py-6 max-w-[1400px] w-full mx-auto animate-fade-in">
          <router-outlet></router-outlet>
        </main>

        <!-- Fixed Mobile Bottom Navigation Bar (App-like Thumb Navigation) -->
        <nav class="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 dark:bg-surface-900/95 backdrop-blur-xl border-t border-surface-200/80 dark:border-surface-800 shadow-[0_-4px_20px_rgba(10,77,104,0.08)] px-1.5 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
          <div class="grid gap-1" [style.grid-template-columns]="'repeat(' + (mobileBottomNav().length + (hasMoreMobileNav() ? 1 : 0)) + ', minmax(0, 1fr))'">
            <a *ngFor="let item of mobileBottomNav(); trackBy: trackNav"
               [routerLink]="item.route"
               routerLinkActive="!text-[#0D9488] dark:!text-teal-300 !bg-teal-50/80 dark:!bg-teal-950/50 font-bold"
               [routerLinkActiveOptions]="{exact: item.route === baseRoute()}"
               class="flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-xl text-surface-500 dark:text-surface-400 transition-colors min-w-0">
              <mat-icon class="!text-[20px] !w-5 !h-5">{{ item.icon }}</mat-icon>
              <span class="text-[10px] leading-tight truncate max-w-full">{{ item.label | translate }}</span>
            </a>

            <button *ngIf="hasMoreMobileNav()"
                    type="button"
                    (click)="mobileOpen.set(true)"
                    class="flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-xl text-surface-500 dark:text-surface-400 hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors min-w-0">
              <mat-icon class="!text-[20px] !w-5 !h-5">apps</mat-icon>
              <span class="text-[10px] leading-tight truncate max-w-full">{{ 'COMMON.ALL' | translate }}</span>
            </button>
          </div>
        </nav>
      </div>
    </div>
  `
})
export class AppShellComponent {
  auth = inject(AuthService);
  lang = inject(LanguageService);
  theme = inject(ThemeService);
  router = inject(Router);

  mobileOpen = signal(false);

  private allNav: NavItem[] = [
    { label: 'NAV.DASHBOARD', icon: 'space_dashboard', route: '/patient/dashboard', roles: ['Patient'] },
    { label: 'NAV.APPOINTMENTS', icon: 'calendar_today', route: '/patient/appointments', roles: ['Patient'] },
    { label: 'NAV.BOOK_NOW', icon: 'add_circle_outline', route: '/patient/book', roles: ['Patient'] },
    { label: 'NAV.DOCTORS', icon: 'stethoscope', route: '/doctors', roles: ['Patient'] },
    { label: 'NAV.MY_PRESCRIPTIONS', icon: 'description', route: '/patient/medical-records', roles: ['Patient'] },
    { label: 'NAV.PROFILE', icon: 'person', route: '/patient/profile', roles: ['Patient'] },

    { label: 'NAV.DASHBOARD', icon: 'space_dashboard', route: '/doctor/dashboard', roles: ['Doctor'] },
    { label: 'NAV.APPOINTMENTS', icon: 'calendar_today', route: '/doctor/appointments', roles: ['Doctor'] },
    { label: 'NAV.QUEUE', icon: 'groups', route: '/doctor/queue', roles: ['Doctor'] },
    { label: 'NAV.MY_PATIENTS', icon: 'people', route: '/doctor/patients', roles: ['Doctor'] },
    { label: 'NAV.SCHEDULE', icon: 'schedule', route: '/doctor/schedule', roles: ['Doctor'] },
    { label: 'NAV.TIME_OFF', icon: 'event_busy', route: '/doctor/time-off', roles: ['Doctor'] },
    { label: 'NAV.PATIENT_RECORDS', icon: 'folder_open', route: '/doctor/records', roles: ['Doctor'] },
    { label: 'NAV.PROFILE', icon: 'person', route: '/doctor/profile', roles: ['Doctor'] },

    { label: 'NAV.DASHBOARD', icon: 'space_dashboard', route: '/admin/dashboard', roles: ['SystemAdmin'] },
    { label: 'NAV.DASHBOARD', icon: 'space_dashboard', route: '/admin/clinic-dashboard', roles: ['ClinicAdmin'] },
    { label: 'NAV.APPOINTMENTS', icon: 'calendar_today', route: '/admin/appointments', roles: ['SystemAdmin', 'ClinicAdmin', 'ClinicStaff'] },
    { label: 'NAV.QUEUE', icon: 'groups', route: '/admin/queue', roles: ['SystemAdmin', 'ClinicAdmin', 'ClinicStaff'] },
    { label: 'NAV.CLINICS', icon: 'local_hospital', route: '/admin/clinics', roles: ['SystemAdmin', 'ClinicAdmin'] },
    { label: 'NAV.DOCTORS', icon: 'stethoscope', route: '/admin/doctors', roles: ['SystemAdmin', 'ClinicAdmin'] },
    { label: 'NAV.CLINIC_DOCTORS', icon: 'assignment_ind', route: '/admin/clinic-doctors', roles: ['ClinicAdmin'] },
    { label: 'NAV.CLINIC_STAFF', icon: 'group', route: '/admin/staff', roles: ['ClinicAdmin'] },
    { label: 'NAV.SPECIALTIES', icon: 'category', route: '/admin/specialties', roles: ['SystemAdmin'] },
    { label: 'NAV.APPROVALS', icon: 'fact_check', route: '/admin/approvals', roles: ['SystemAdmin'] },
    { label: 'NAV.REPORTS', icon: 'analytics', route: '/admin/reports', roles: ['SystemAdmin', 'ClinicAdmin'] },
    { label: 'NAV.AUDIT_LOGS', icon: 'policy', route: '/admin/audit-logs', roles: ['SystemAdmin', 'ClinicAdmin'] },
    { label: 'NAV.USERS', icon: 'manage_accounts', route: '/admin/users', roles: ['SystemAdmin'] }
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

  mobileBottomNav = computed(() => this.visibleNav().slice(0, 4));
  hasMoreMobileNav = computed(() => this.visibleNav().length > 4);

  baseRoute = computed(() => {
    const roles = this.auth.roles();
    if (roles.includes('SystemAdmin')) return '/admin/dashboard';
    if (roles.includes('ClinicAdmin')) return '/admin/clinic-dashboard';
    if (roles.includes('ClinicStaff')) return '/admin/appointments';
    if (roles.includes('Doctor')) return '/doctor/dashboard';
    if (roles.includes('Patient')) return '/patient/dashboard';
    return '/';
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
