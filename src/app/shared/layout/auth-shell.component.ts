import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterOutlet } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { TranslateModule } from '@ngx-translate/core';
import { LanguageService } from '../../core/services/language.service';
import { ShefaaLogoComponent } from '../components/shefaa-logo.component';

@Component({
  selector: 'app-auth-shell',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, MatButtonModule, MatIconModule, MatMenuModule, TranslateModule, ShefaaLogoComponent],
  template: `
    <div class="min-h-screen flex flex-col bg-[#F6F9FA] dark:bg-surface-950">
      <header class="bg-gradient-to-r from-[#065F46] via-[#047857] to-[#009A66] text-white shadow-md shadow-[#065F46]/15">
        <div class="max-w-7xl mx-auto px-4 lg:px-8 h-16 flex items-center justify-between">
          <a routerLink="/" class="flex items-center gap-2.5 group">
            <app-shefaa-logo size="sm" variant="light" class="group-hover:scale-105 transition-transform duration-200"></app-shefaa-logo>
            <div class="leading-tight">
              <div class="font-extrabold text-white text-lg tracking-tight">{{ 'APP_NAME' | translate }}</div>
              <div class="text-[10px] tracking-wider text-emerald-100/85 font-medium hidden sm:block">{{ 'APP_TAGLINE' | translate }}</div>
            </div>
          </a>
          <button mat-icon-button class="!rounded-xl !text-white/90 hover:!bg-white/10" [matMenuTriggerFor]="langMenu">
            <mat-icon>translate</mat-icon>
          </button>
          <mat-menu #langMenu="matMenu">
            <button mat-menu-item (click)="lang.setLanguage('en')" class="!rounded-lg">English</button>
            <button mat-menu-item (click)="lang.setLanguage('ar')" class="!rounded-lg">العربية</button>
          </mat-menu>
        </div>
      </header>

      <main class="flex-1 flex items-center justify-center p-4 sm:p-6">
        <router-outlet></router-outlet>
      </main>
    </div>
  `
})
export class AuthShellComponent {
  lang = inject(LanguageService);
}