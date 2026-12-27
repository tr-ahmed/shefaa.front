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

interface NavItem {
  label: string;
  icon: string;
  route: string;
  roles?: string[];
  group?: 'main' | 'manage' | 'account';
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
          <!-- Main Group -->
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

          <!-- Management Group -->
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

        <!-- Calm Frosted Top Header (Unified Light/Dark on Mobile & Desktop) -->
        <header class="sticky top-0 z-20 h-16 bg-white/85 dark:bg-surface-900/85 backdrop-blur-xl border-b border-surface-200/70 dark:border-surface-800/80 px-3 sm:px-5 lg:px-8 flex items-center justify-between gap-3">
          <!-- Start: Mobile Menu + Brand / Desktop Active Context -->
          <div class="flex items-center gap-2.5 min-w-0">
            <button type="button" (click)="mobileOpen.set(!mobileOpen())" aria-label="Menu"
                    class="lg:hidden w-10 h-10 rounded-xl flex items-center justify-center text-surface-600 dark:text-surface-300 hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors">
              <mat-icon>menu</mat-icon>
            </button>

            <a routerLink="/" class="lg:hidden flex items-center gap-2 min-w-0">
              <div class="w-8 h-8 rounded-xl bg-gradient-to-br from-[#0B1F2E] to-[#0D9488] text-white flex items-center justify-center shrink-0">
                <mat-icon class="!text-[17px] !w-[17px] !h-[17px]">medical_services</mat-icon>
              </div>
              <span class="font-black text-surface-900 dark:text-white text-base tracking-tight truncate">{{ 'APP_NAME' | translate }}</span>
            </a>

            <!-- Desktop Subtle Workspace Indicator -->
            <div class="hidden lg:flex items-center gap-2.5">
              <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-100 dark:bg-surface-800 text-xs font-bold text-surface-600 dark:text-surface-300">
                <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
                {{ roleLabel() | translate }}
              </span>
              <span class="text-xs text-surface-400 dark:text-surface-500 font-medium">{{ todayChip() }}</span>
            </div>
          </div>

          <!-- End: Calm Utility Pills -->
          <div class="flex items-center gap-1.5 sm:gap-2">
            <!-- Language Pill -->
            <button type="button" (click)="lang.toggle()"
                    [matTooltip]="lang.currentLang() === 'en' ? 'العربية' : 'English'"
                    class="h-9 px-3 rounded-xl bg-surface-100/80 dark:bg-surface-800 hover:bg-surface-200/70 dark:hover:bg-surface-700 text-surface-700 dark:text-surface-200 text-xs font-bold inline-flex items-center gap-1.5 transition-colors">
              <mat-icon class="!text-[16px] !w-4 !h-4 text-[#0D9488]">translate</mat-icon>
              <span>{{ lang.currentLang() === 'en' ? 'عربي' : 'EN' }}</span>
            </button>

            <!-- Theme Toggle -->
            <button type="button" (click)="theme.toggle()"
                    [matTooltip]="(theme.isDark() ? 'LIGHT_MODE' : 'DARK_MODE') | translate"
                    class="w-9 h-9 rounded-xl bg-surface-100/80 dark:bg-surface-800 hover:bg-surface-200/70 dark:hover:bg-surface-700 text-surface-600 dark:text-surface-300 inline-flex items-center justify-center transition-colors">
              <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">{{ theme.isDark() ? 'light_mode' : 'dark_mode' }}</mat-icon>
            </button>

            <!-- Notifications -->
            <app-notification-bell></app-notification-bell>

            <!-- Mobile User Avatar -->
            <button type="button" [matMenuTriggerFor]="userMenu" aria-label="User menu"
                    class="lg:hidden w-9 h-9 rounded-xl bg-gradient-to-br from-[#0A4D68] to-[#0D9488] text-white flex items-center justify-center text-xs font-extrabold shadow-sm">
              {{ initials() }}
            </button>
          </div>
        </header>

        <!-- ══════════════════════ MOBILE SLIDE DRAWER ══════════════════════ -->
        <div *ngIf="mobileOpen()" class="lg:hidden fixed inset-0 z-50">
          <div class="absolute inset-0 bg-[#0B1F2E]/40 backdrop-blur-sm" (click)="mobileOpen.set(false)"></div>
          <aside class="absolute inset-y-0 start-0 w-[290px] max-w-[85vw] bg-white dark:bg-surface-900 shadow-2xl flex flex-col animate-slide-in"
                 (click)="$event.stopPropagation()">
            <div class="p-4 flex items-center justify-between border-b border-surface-100 dark:border-surface-800">
              <div class="flex items-center gap-2.5">
                <div class="w-9 h-9 rounded-xl bg-gradient-to-br from-[#0B1F2E] to-[#0D9488] text-white flex items-center justify-center">
                  <mat-icon class="!text-[18px]">medical_services</mat-icon>
                </div>
                <div>
                  <div class="font-black text-surface-900 dark:text-white text-sm">{{ 'APP_NAME' | translate }}</div>
                  <div class="text-[11px] text-[#0D9488] font-semibold">{{ roleLabel() | translate }}</div>
                </div>
              </div>
              <button type="button" (click)="mobileOpen.set(false)"
                      class="w-8 h-8 rounded-xl bg-surface-100 dark:bg-surface-800 text-surface-500 flex items-center justify-center">
                <mat-icon class="!text-lg">close</mat-icon>
              </button>
            </div>

            <div class="p-3 space-y-1 flex-1 overflow-y-auto">
              <a *ngFor="let item of visibleNav(); trackBy: trackNav"
                 [routerLink]="item.route"
                 routerLinkActive="nav-active"
                 [routerLinkActiveOptions]="{exact: item.route === baseRoute()}"
                 (click)="mobileOpen.set(false)"
                 class="nav-item flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-semibold text-surface-600 dark:text-surface-300 hover:bg-surface-100 dark:hover:bg-surface-800 transition-all">
                <mat-icon class="nav-icon !text-[20px] !w-5 !h-5 text-surface-400">{{ item.icon }}</mat-icon>
                <span>{{ item.label | translate }}</span>
              </a>
            </div>

            <div class="p-3 border-t border-surface-100 dark:border-surface-800 space-y-1.5">
              <button type="button" (click)="auth.logout()"
                      class="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-2xl bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 font-bold text-sm">
                <mat-icon class="!text-[18px]">logout</mat-icon>
                <span>{{ 'NAV.LOGOUT' | translate }}</span>
              </button>
            </div>
          </aside>
        </div>

        <!-- ══════════════════════ PAGE CONTENT ══════════════════════ -->
        <main class="flex-1 px-3.5 sm:px-6 lg:px-8 pt-5 pb-28 lg:py-7 max-w-[1440px] w-full mx-auto animate-fade-in">
          <router-outlet></router-outlet>
        </main>

        <!-- ══════════════════════ FLOATING MOBILE BOTTOM NAV ══════════════════════ -->
        <nav class="lg:hidden fixed bottom-2.5 inset-x-3 z-30 bg-white/95 dark:bg-surface-900/95 backdrop-blur-xl border border-surface-200/80 dark:border-surface-800 rounded-2xl shadow-[0_10px_30px_-8px_rgba(11,31,46,0.22)] p-1.5">
          <div class="grid gap-1" [style.grid-template-columns]="'repeat(' + (mobileBottomNav().length + (hasMoreMobileNav() ? 1 : 0)) + ', minmax(0, 1fr))'">
            <a *ngFor="let item of mobileBottomNav(); trackBy: trackNav"
               [routerLink]="item.route"
               routerLinkActive="!text-[#0D9488] dark:!text-teal-300 !bg-[#eef9fa] dark:!bg-teal-950/60 font-bold"
               [routerLinkActiveOptions]="{exact: item.route === baseRoute()}"
               class="flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-xl text-surface-500 dark:text-surface-400 transition-all min-w-0">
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

  mobileOpen = signal(false);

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
  mobileBottomNav = computed(() => this.visibleNav().slice(0, 4));
  hasMoreMobileNav = computed(() => this.visibleNav().length > 4);

  quickAction = computed(() => {
    const roles = this.auth.roles();
    if (roles.includes('Patient')) return { label: 'PATIENT.QUICK_BOOK', icon: 'add', route: '/patient/book' };
    if (roles.includes('Doctor')) return { label: 'NAV.QUEUE', icon: 'groups', route: '/doctor/queue' };
    if (roles.includes('ClinicAdmin') || roles.includes('SystemAdmin')) return { label: 'NAV.REPORTS', icon: 'analytics', route: '/admin/reports' };
    return null;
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
