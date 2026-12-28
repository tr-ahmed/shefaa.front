import { Component, DestroyRef, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { TranslateModule } from '@ngx-translate/core';
import { DataService } from '../../core/services/data.service';
import { AuthService } from '../../core/services/auth.service';
import { LanguageService } from '../../core/services/language.service';
import { RealtimeService } from '../../core/services/realtime.service';
import { ClinicDto, ClinicQueueSummaryDto, DoctorDto, QueueEntryDto } from '../../core/models';
import { ShefaaLogoComponent } from '../../shared/components/shefaa-logo.component';

@Component({
  selector: 'app-queue-display',
  standalone: true,
  imports: [CommonModule, FormsModule, DatePipe, RouterLink, MatIconModule, TranslateModule, ShefaaLogoComponent],
  template: `
    <div class="min-h-screen flex flex-col bg-[#071522] text-white select-none overflow-hidden relative">

      <!-- Ambient Clinical Glow Orbs -->
      <div class="pointer-events-none fixed -top-32 -end-24 w-[460px] h-[460px] rounded-full bg-[#0D9488]/20 blur-[110px]"></div>
      <div class="pointer-events-none fixed -bottom-36 -start-24 w-[420px] h-[420px] rounded-full bg-[#0A4D68]/35 blur-[110px]"></div>

      <!-- ══════════════════════ TOP BROADCAST HEADER ══════════════════════ -->
      <header class="relative z-20 border-b border-white/10 bg-[#0B1F2E]/85 backdrop-blur-xl px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4">

        <!-- Facility Identity + Logo -->
        <div class="flex items-center gap-3.5 min-w-0">
          <app-shefaa-logo size="md" variant="light"></app-shefaa-logo>
          <div class="min-w-0">
            <div class="flex items-center gap-2.5 flex-wrap">
              <h1 class="text-lg sm:text-2xl font-black tracking-tight text-white truncate">
                {{ facilityName() }}
              </h1>
              <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>{{ isAr() ? 'نداء آلي مباشر' : 'LIVE CALLING' }}</span>
              </span>
            </div>
            <p class="text-xs text-teal-200/75 truncate mt-0.5">
              {{ facilitySubtitle() }}
            </p>
          </div>
        </div>

        <!-- Live Clock + Controls -->
        <div class="flex items-center gap-2 sm:gap-3 flex-wrap">
          <!-- Facility Switcher (if multiple) -->
          <select *ngIf="clinics().length > 1"
                  [ngModel]="clinicId()"
                  (ngModelChange)="switchClinic($event)"
                  class="px-3 py-2 rounded-xl bg-white/10 border border-white/15 text-xs font-bold text-white focus:outline-none focus:border-[#14B8A6] cursor-pointer">
            <option *ngFor="let c of clinics()" [ngValue]="c.id" class="bg-[#0B1F2E] text-white">
              {{ isAr() ? (c.nameAr || c.name) : c.name }}
            </option>
          </select>

          <!-- Doctor / Room Filter -->
          <select *ngIf="doctors().length > 0"
                  [ngModel]="selectedDoctorId()"
                  (ngModelChange)="onDoctorFilter($event)"
                  class="px-3 py-2 rounded-xl bg-white/10 border border-white/15 text-xs font-bold text-white focus:outline-none focus:border-[#14B8A6] cursor-pointer">
            <option [ngValue]="0" class="bg-[#0B1F2E] text-white">{{ isAr() ? 'كل العيادات / الغرف' : 'All Rooms / Doctors' }}</option>
            <option *ngFor="let d of doctors()" [ngValue]="d.id" class="bg-[#0B1F2E] text-white">{{ d.fullName }}</option>
          </select>

          <!-- Control Pills -->
          <div class="flex items-center gap-1.5">
            <button type="button" (click)="toggleSound()"
                    [title]="isAr() ? 'تفعيل/كتم النداء الصوتي' : 'Toggle Voice Announcement'"
                    class="h-9 px-3 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 transition-all"
                    [ngClass]="soundEnabled()
                      ? 'bg-[#0D9488] border-[#14B8A6] text-white shadow-sm'
                      : 'bg-white/10 border-white/15 text-white/70 hover:bg-white/15'">
              <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">{{ soundEnabled() ? 'volume_up' : 'volume_off' }}</mat-icon>
              <span class="hidden sm:inline">{{ soundEnabled() ? (isAr() ? 'الصوت مفعّل' : 'Audio On') : (isAr() ? 'صامت' : 'Muted') }}</span>
            </button>

            <button type="button" (click)="announceCurrent()"
                    [disabled]="!primaryActive()"
                    [title]="isAr() ? 'إعادة النداء الصوتي الآن' : 'Recall Announcement'"
                    class="h-9 px-3 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-40 border border-white/15 text-xs font-bold text-white inline-flex items-center gap-1.5 transition-all">
              <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">campaign</mat-icon>
              <span class="hidden md:inline">{{ isAr() ? 'إعادة النداء' : 'Recall' }}</span>
            </button>

            <button type="button" (click)="privacyMode.set(!privacyMode())"
                    [title]="isAr() ? 'وضع الخصوصية (إخفاء الاسم الكامل)' : 'Privacy Mode'"
                    class="h-9 w-9 rounded-xl border inline-flex items-center justify-center transition-all"
                    [ngClass]="privacyMode()
                      ? 'bg-amber-500/20 border-amber-400/40 text-amber-300'
                      : 'bg-white/10 border-white/15 text-white/80 hover:bg-white/20'">
              <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">{{ privacyMode() ? 'visibility_off' : 'visibility' }}</mat-icon>
            </button>

            <button type="button" (click)="lang.toggle()"
                    [title]="isAr() ? 'تبديل اللغة' : 'Switch Language'"
                    class="h-9 px-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-extrabold text-white transition-all">
              {{ isAr() ? 'EN' : 'عربي' }}
            </button>

            <button type="button" (click)="toggleFullscreen()"
                    [title]="isAr() ? 'ملء الشاشة' : 'Fullscreen'"
                    class="h-9 w-9 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white inline-flex items-center justify-center transition-all">
              <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">{{ isFullscreen() ? 'fullscreen_exit' : 'fullscreen' }}</mat-icon>
            </button>

            <a [routerLink]="backRoute()"
               [title]="isAr() ? 'العودة لإدارة الطابور' : 'Back to Queue Management'"
               class="h-9 w-9 rounded-xl bg-white/10 hover:bg-red-500/30 border border-white/15 text-white inline-flex items-center justify-center transition-all">
              <mat-icon class="!text-[18px] !w-[18px] !h-[18px]">close</mat-icon>
            </a>
          </div>

          <!-- Digital Clock -->
          <div class="hidden xl:flex flex-col items-end ps-3 border-s border-white/15 leading-tight">
            <div class="text-2xl font-black font-mono tracking-wider text-white tabular-nums">
              {{ now() | date:'hh:mm:ss a' }}
            </div>
            <div class="text-[11px] font-semibold text-teal-200/80">
              {{ formattedDate() }}
            </div>
          </div>
        </div>
      </header>

      <!-- ══════════════════════ MAIN SPLIT BOARD ══════════════════════ -->
      <main class="relative z-10 flex-1 grid lg:grid-cols-12 gap-5 p-4 sm:p-6 lg:p-8 min-h-0">

        <!-- LEFT/START (7 cols): NOW CALLING SPOTLIGHT -->
        <section class="lg:col-span-7 flex flex-col gap-5">
          <div class="flex-1 relative overflow-hidden rounded-[32px] border border-white/15 p-6 sm:p-10 flex flex-col justify-between shadow-[0_30px_80px_-20px_rgba(0,0,0,0.65)] transition-all duration-500"
               [ngClass]="flashCall()
                 ? 'bg-gradient-to-br from-[#0D9488] via-[#0A4D68] to-[#0B1F2E] ring-4 ring-[#14B8A6]/70 scale-[1.005]'
                 : 'bg-gradient-to-br from-[#0E2A3F] via-[#0B2235] to-[#091826]'">

            <!-- Subtle Ambient Ring -->
            <div class="pointer-events-none absolute -top-24 -end-24 w-80 h-80 rounded-full bg-[#14B8A6]/20 blur-3xl"></div>

            <!-- Active Call State -->
            <ng-container *ngIf="primaryActive() as current; else idleState">
              <div class="relative z-10 flex items-center justify-between gap-3 flex-wrap">
                <div class="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-[#14B8A6]/20 border border-[#14B8A6]/40 text-teal-200 text-sm sm:text-base font-extrabold">
                  <span class="w-3 h-3 rounded-full bg-[#14B8A6] animate-ping"></span>
                  <span>{{ isAr() ? 'النداء الحالي — يرجى التوجه لغرفة الكشف' : 'NOW CALLING — PLEASE PROCEED' }}</span>
                </div>
                <span *ngIf="current.isWalkIn" class="px-3 py-1 rounded-full bg-amber-400/20 border border-amber-300/30 text-amber-200 text-xs font-bold">
                  {{ isAr() ? 'حضور فوري' : 'Walk-In' }}
                </span>
              </div>

              <!-- Massive Ticket Number & Patient Info -->
              <div class="relative z-10 my-auto py-6 flex flex-col items-center text-center">
                <div class="text-xs sm:text-sm font-bold uppercase tracking-[0.25em] text-teal-200/75 mb-2">
                  {{ isAr() ? 'رقم الدور' : 'TICKET NUMBER' }}
                </div>
                <div class="text-[96px] sm:text-[138px] lg:text-[168px] font-black leading-none tracking-tight text-white tabular-nums drop-shadow-[0_12px_35px_rgba(20,184,166,0.45)]">
                  #{{ formatTicket(current.queueNumber) }}
                </div>
                <div class="mt-4 text-2xl sm:text-4xl font-extrabold text-teal-100 tracking-tight max-w-full truncate px-4">
                  {{ displayPatientName(current) }}
                </div>
              </div>

              <!-- Doctor / Room Footer Strip -->
              <div class="relative z-10 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-md p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
                <div class="flex items-center gap-3.5 min-w-0">
                  <div class="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br from-[#14B8A6] to-[#0A4D68] flex items-center justify-center text-white shrink-0 shadow-lg">
                    <mat-icon class="!text-[28px] !w-7 !h-7">medical_information</mat-icon>
                  </div>
                  <div class="min-w-0">
                    <div class="text-xs font-semibold text-teal-200/80">{{ isAr() ? 'عيادة / غرفة الطبيب' : 'Consultation Room / Doctor' }}</div>
                    <div class="text-lg sm:text-2xl font-black text-white truncate">{{ current.doctorName }}</div>
                  </div>
                </div>
                <div class="text-end">
                  <div class="text-xs text-white/60 font-semibold">{{ isAr() ? 'وقت الموعد' : 'Scheduled' }}</div>
                  <div class="text-base sm:text-lg font-extrabold text-teal-300 font-mono">
                    {{ current.scheduledStart | date:'hh:mm a' }}
                  </div>
                </div>
              </div>
            </ng-container>

            <!-- Idle / Waiting State -->
            <ng-template #idleState>
              <div class="relative z-10 my-auto flex flex-col items-center text-center py-10 px-4">
                <div class="w-24 h-24 rounded-3xl bg-white/10 border border-white/15 flex items-center justify-center mb-6">
                  <mat-icon class="!text-[52px] !w-[52px] !h-[52px] text-[#14B8A6]">notifications_active</mat-icon>
                </div>
                <h2 class="text-2xl sm:text-4xl font-black text-white tracking-tight">
                  {{ isAr() ? 'أهلاً بكم في ' + facilityName() : 'Welcome to ' + facilityName() }}
                </h2>
                <p class="text-sm sm:text-lg text-teal-100/75 mt-3 max-w-lg leading-relaxed">
                  {{ isAr() ? 'سيظهر رقم الدور التالي هنا تلقائياً فور النداء من غرفة الكشف. نتمنى لكم الشفاء العاجل.' : 'The next ticket number will appear here automatically when called. We wish you good health.' }}
                </p>
              </div>
            </ng-template>
          </div>

          <!-- Other Simultaneous Active Rooms (for Multi-Doctor Hospitals & Medical Centers) -->
          <div *ngIf="otherActiveRooms().length > 0" class="grid sm:grid-cols-2 gap-3.5">
            <div *ngFor="let r of otherActiveRooms()"
                 class="rounded-2xl bg-white/8 border border-white/15 p-4 flex items-center justify-between gap-3">
              <div class="flex items-center gap-3 min-w-0">
                <div class="w-12 h-12 rounded-xl bg-[#0D9488] text-white font-black text-xl flex items-center justify-center shrink-0 tabular-nums">
                  #{{ formatTicket(r.queueNumber) }}
                </div>
                <div class="min-w-0">
                  <div class="font-extrabold text-white truncate">{{ displayPatientName(r) }}</div>
                  <div class="text-xs text-teal-200/80 truncate">{{ r.doctorName }}</div>
                </div>
              </div>
              <span class="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-300 shrink-0">
                {{ isAr() ? 'بالداخل' : 'In Room' }}
              </span>
            </div>
          </div>
        </section>

        <!-- RIGHT/END (5 cols): UPCOMING WAITING BOARD -->
        <aside class="lg:col-span-5 flex flex-col gap-4 min-h-0">

          <!-- Live Stats Strip -->
          <div class="grid grid-cols-2 gap-3.5">
            <div class="rounded-2xl bg-white/8 border border-white/12 p-4 flex items-center justify-between">
              <div>
                <div class="text-xs font-semibold text-white/65">{{ isAr() ? 'في الانتظار الآن' : 'Waiting Now' }}</div>
                <div class="text-3xl sm:text-4xl font-black text-amber-300 mt-1 tabular-nums">{{ summary()?.waitingCount ?? 0 }}</div>
              </div>
              <div class="w-12 h-12 rounded-2xl bg-amber-400/15 text-amber-300 flex items-center justify-center">
                <mat-icon class="!text-[26px]">groups</mat-icon>
              </div>
            </div>
            <div class="rounded-2xl bg-white/8 border border-white/12 p-4 flex items-center justify-between">
              <div>
                <div class="text-xs font-semibold text-white/65">{{ isAr() ? 'تم الكشف اليوم' : 'Completed Today' }}</div>
                <div class="text-3xl sm:text-4xl font-black text-emerald-300 mt-1 tabular-nums">{{ summary()?.completedToday ?? 0 }}</div>
              </div>
              <div class="w-12 h-12 rounded-2xl bg-emerald-400/15 text-emerald-300 flex items-center justify-center">
                <mat-icon class="!text-[26px]">task_alt</mat-icon>
              </div>
            </div>
          </div>

          <!-- Waiting Queue List Card -->
          <div class="flex-1 rounded-[28px] bg-white/[0.06] border border-white/12 backdrop-blur-md p-5 flex flex-col min-h-[300px]">
            <div class="flex items-center justify-between gap-2 pb-4 border-b border-white/10">
              <div class="flex items-center gap-2.5">
                <mat-icon class="text-[#14B8A6]">format_list_numbered</mat-icon>
                <h2 class="text-base sm:text-lg font-extrabold text-white">
                  {{ isAr() ? 'الأدوار القادمة في الانتظار' : 'Up Next in Queue' }}
                </h2>
              </div>
              <span class="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-white/10 text-teal-200 tabular-nums">
                {{ waitingEntries().length }}
              </span>
            </div>

            <div *ngIf="waitingEntries().length === 0" class="flex-1 flex flex-col items-center justify-center text-center py-10 text-white/50">
              <mat-icon class="!text-[48px] !w-12 !h-12 mb-2 opacity-40">event_seat</mat-icon>
              <p class="text-sm font-semibold">{{ isAr() ? 'لا توجد أدوار في الانتظار حالياً' : 'No patients currently waiting' }}</p>
            </div>

            <div *ngIf="waitingEntries().length > 0" class="flex-1 overflow-y-auto space-y-2.5 pt-4 pe-1">
              <div *ngFor="let e of waitingEntries().slice(0, 8); let i = index"
                   class="rounded-2xl p-3.5 sm:p-4 flex items-center justify-between gap-3 transition-all"
                   [ngClass]="i === 0
                     ? 'bg-gradient-to-r from-[#0D9488]/30 to-[#0A4D68]/30 border border-[#14B8A6]/50 shadow-lg'
                     : 'bg-white/[0.05] border border-white/10'">
                <div class="flex items-center gap-3.5 min-w-0">
                  <div class="w-12 h-12 rounded-xl font-black text-lg flex items-center justify-center shrink-0 tabular-nums"
                       [ngClass]="i === 0 ? 'bg-[#14B8A6] text-[#071522]' : 'bg-white/10 text-white'">
                    #{{ formatTicket(e.queueNumber) }}
                  </div>
                  <div class="min-w-0">
                    <div class="flex items-center gap-2">
                      <span class="font-bold text-base text-white truncate">{{ displayPatientName(e) }}</span>
                      <span *ngIf="i === 0" class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-[#14B8A6] text-[#071522] shrink-0">
                        {{ isAr() ? 'التالي' : 'NEXT' }}
                      </span>
                    </div>
                    <div class="text-xs text-teal-200/75 truncate mt-0.5">{{ e.doctorName }}</div>
                  </div>
                </div>
                <div class="text-end shrink-0">
                  <div class="text-xs font-mono font-bold text-white/80">{{ e.scheduledStart | date:'hh:mm a' }}</div>
                  <div class="text-[10px] text-white/50 mt-0.5">
                    {{ e.isWalkIn ? (isAr() ? 'حضور فوري' : 'Walk-In') : (isAr() ? 'حجز مسبق' : 'Booked') }}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </main>

      <!-- ══════════════════════ BOTTOM TICKER FOOTER ══════════════════════ -->
      <footer class="relative z-20 border-t border-white/10 bg-[#0B1F2E]/90 px-4 sm:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs text-teal-100/80">
        <div class="flex items-center gap-2">
          <mat-icon class="!text-[16px] !w-4 !h-4 text-[#14B8A6]">info</mat-icon>
          <span>
            {{ isAr()
              ? 'يرجى متابعة رقم دورك على الشاشة والتوجه فور النداء • نتمنى لكم دوام الصحة والعافية'
              : 'Please watch your ticket number and proceed promptly when called • Wishing you good health' }}
          </span>
        </div>
        <div class="flex items-center gap-3 text-[11px] text-white/55">
          <span>{{ isAr() ? 'تحديث تلقائي كل 10 ثوانٍ' : 'Auto-refresh every 10s' }}</span>
          <span>•</span>
          <span class="font-bold text-teal-300">{{ 'APP_NAME' | translate }}</span>
        </div>
      </footer>
    </div>
  `
})
export class QueueDisplayComponent implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private data = inject(DataService);
  private auth = inject(AuthService);
  private destroyRef = inject(DestroyRef);
  lang = inject(LanguageService);
  realtime = inject(RealtimeService);

  clinics = signal<ClinicDto[]>([]);
  doctors = signal<DoctorDto[]>([]);
  clinicId = signal<number>(0);
  selectedDoctorId = signal<number>(0);
  summary = signal<ClinicQueueSummaryDto | null>(null);
  now = signal<Date>(new Date());

  soundEnabled = signal(true);
  privacyMode = signal(false);
  isFullscreen = signal(false);
  flashCall = signal(false);

  private lastAnnouncedKey = '';
  private clockTimer: ReturnType<typeof setInterval> | null = null;
  private pollTimer: ReturnType<typeof setInterval> | null = null;
  private flashTimer: ReturnType<typeof setTimeout> | null = null;

  isAr = computed(() => this.lang.currentLang() === 'ar');

  currentClinic = computed(() => this.clinics().find(c => c.id === this.clinicId()) || null);

  facilityName = computed(() => {
    const c = this.currentClinic();
    if (!c) return this.isAr() ? 'شاشة النداء الآلي — شفاء' : 'Shefaa Queue Display';
    return this.isAr() ? (c.nameAr || c.name) : c.name;
  });

  facilitySubtitle = computed(() => {
    const c = this.currentClinic();
    if (!c) return this.isAr() ? 'منصة شفاء لإدارة المنشآت الطبية' : 'Shefaa Smart Medical Facilities Platform';
    const parts = [c.address, c.city, c.governorate].filter(Boolean);
    return parts.join(' • ') || (this.isAr() ? 'منصة شفاء لإدارة المنشآت الطبية' : 'Shefaa Smart Medical Facilities Platform');
  });

  activeEntries = computed<QueueEntryDto[]>(() => {
    const s = this.summary();
    if (!s) return [];
    const inProg = (s.entries || []).filter(e => e.status === 'InProgress');
    if (inProg.length > 0) return inProg;
    return s.currentlyServing ? [s.currentlyServing] : [];
  });

  primaryActive = computed<QueueEntryDto | null>(() => this.activeEntries()[0] || null);
  otherActiveRooms = computed<QueueEntryDto[]>(() => this.activeEntries().slice(1, 5));

  waitingEntries = computed<QueueEntryDto[]>(() => {
    const s = this.summary();
    if (!s?.entries) return [];
    return s.entries
      .filter(e => e.status !== 'InProgress' && e.status !== 'Completed' && e.status !== 'Cancelled' && e.status !== 'NoShow')
      .sort((a, b) => a.queueNumber - b.queueNumber);
  });

  backRoute = computed(() => this.auth.hasRole('Doctor') && !this.auth.hasRole('SystemAdmin') && !this.auth.hasRole('ClinicAdmin')
    ? '/doctor/queue'
    : '/admin/queue'
  );

  ngOnInit() {
    this.clockTimer = setInterval(() => this.now.set(new Date()), 1000);
    this.pollTimer = setInterval(() => this.refresh(true), 10000);

    document.addEventListener('fullscreenchange', this.onFullscreenChange);

    const routeClinicId = Number(this.route.snapshot.paramMap.get('clinicId') || 0);
    const routeDoctorId = Number(this.route.snapshot.queryParamMap.get('doctorId') || 0);
    if (routeDoctorId) this.selectedDoctorId.set(routeDoctorId);

    this.loadClinics(routeClinicId);

    this.realtime.connect();
    const sub = this.realtime.queueUpdated$.subscribe(evt => {
      if (evt.clinicId === this.clinicId() && (!this.selectedDoctorId() || evt.doctorId === this.selectedDoctorId())) {
        this.applyQueueSummary(evt.summary, true);
      }
    });
    this.destroyRef.onDestroy(() => {
      sub.unsubscribe();
      if (this.clinicId()) this.realtime.leaveClinicQueue(this.clinicId());
    });
  }

  ngOnDestroy() {
    if (this.clockTimer) clearInterval(this.clockTimer);
    if (this.pollTimer) clearInterval(this.pollTimer);
    if (this.flashTimer) clearTimeout(this.flashTimer);
    document.removeEventListener('fullscreenchange', this.onFullscreenChange);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  private onFullscreenChange = () => {
    this.isFullscreen.set(!!document.fullscreenElement);
  };

  private loadClinics(preferredId: number) {
    const isRestricted = this.auth.hasRole('ClinicAdmin') && !this.auth.hasRole('SystemAdmin');
    if (isRestricted) {
      this.data.getMyClinics().subscribe(list => this.applyClinics(list || [], preferredId));
    } else {
      this.data.listClinics(1, 100, undefined, undefined, false).subscribe(r => this.applyClinics(r.items || [], preferredId));
    }
  }

  private applyClinics(list: ClinicDto[], preferredId: number) {
    this.clinics.set(list);
    const chosen = (preferredId && list.some(c => c.id === preferredId))
      ? preferredId
      : (list[0]?.id || preferredId || 0);
    if (chosen) {
      this.clinicId.set(chosen);
      this.realtime.joinClinicQueue(chosen);
      this.loadDoctors(chosen);
      this.refresh(false);
    }
  }

  private loadDoctors(cId: number) {
    this.data.listDoctors(1, 100, undefined, undefined, true, cId).subscribe(r => {
      this.doctors.set(r.items || []);
    });
  }

  switchClinic(newId: number) {
    const prev = this.clinicId();
    if (prev) this.realtime.leaveClinicQueue(prev);
    this.clinicId.set(newId);
    this.realtime.joinClinicQueue(newId);
    this.selectedDoctorId.set(0);
    this.lastAnnouncedKey = '';
    this.router.navigate(['/queue-display', newId], { replaceUrl: true });
    this.loadDoctors(newId);
    this.refresh(false);
  }

  onDoctorFilter(docId: number) {
    this.selectedDoctorId.set(docId);
    this.refresh(false);
  }

  refresh(announceIfChanged: boolean) {
    const cId = this.clinicId();
    if (!cId) return;
    const dId = this.selectedDoctorId() || undefined;
    this.data.getClinicQueue(cId, dId).subscribe({
      next: res => this.applyQueueSummary(res, announceIfChanged)
    });
  }

  private applyQueueSummary(res: ClinicQueueSummaryDto, announceIfChanged: boolean) {
    this.summary.set(res);
    const active = this.primaryActive();
    if (active) {
      const key = `${active.appointmentId}-${active.queueNumber}`;
      if (announceIfChanged && this.lastAnnouncedKey && key !== this.lastAnnouncedKey) {
        this.triggerCallAnnouncement(active);
      }
      this.lastAnnouncedKey = key;
    }
  }

  toggleSound() {
    const next = !this.soundEnabled();
    this.soundEnabled.set(next);
    if (next) this.playChime();
  }

  announceCurrent() {
    const active = this.primaryActive();
    if (active) this.triggerCallAnnouncement(active);
  }

  private triggerCallAnnouncement(entry: QueueEntryDto) {
    this.flashCall.set(true);
    if (this.flashTimer) clearTimeout(this.flashTimer);
    this.flashTimer = setTimeout(() => this.flashCall.set(false), 3800);

    if (!this.soundEnabled()) return;
    this.playChime();
    setTimeout(() => this.speakTicket(entry), 650);
  }

  private playChime() {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;

      const playTone = (freq: number, start: number, duration: number) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.exponentialRampToValueAtTime(0.28, start + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + duration);
      };

      // Classic pleasant two-tone hospital chime (G5 -> E5)
      playTone(783.99, now, 0.42);
      playTone(659.25, now + 0.28, 0.55);
      setTimeout(() => ctx.close(), 1200);
    } catch {
      // Browser autoplay policy may block until user interacts
    }
  }

  private speakTicket(entry: QueueEntryDto) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const text = this.isAr()
        ? `تذكرة رقم ${entry.queueNumber}، يرجى التوجه إلى عيادة ${entry.doctorName}`
        : `Ticket number ${entry.queueNumber}, please proceed to ${entry.doctorName}`;
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = this.isAr() ? 'ar-EG' : 'en-US';
      utter.rate = 0.92;
      window.speechSynthesis.speak(utter);
    } catch {
      // Ignore speech synthesis errors on unsupported environments
    }
  }

  toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  formatTicket(n: number): string {
    return n < 10 ? `0${n}` : `${n}`;
  }

  displayPatientName(e: QueueEntryDto): string {
    if (!this.privacyMode()) return e.patientName;
    const first = (e.patientName || '').trim().split(/\s+/)[0] || '';
    return this.isAr() ? `${first} •••` : `${first} •••`;
  }

  formattedDate(): string {
    return this.now().toLocaleDateString(this.isAr() ? 'ar-EG' : 'en-US', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
    });
  }
}
