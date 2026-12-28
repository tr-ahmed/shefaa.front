import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { DataService } from '../../core/services/data.service';
import { LanguageService } from '../../core/services/language.service';
import { ToastService } from '../../core/services/toast.service';
import { MedicalRecordDto, PatientDto } from '../../core/models';

@Component({
  selector: 'app-medical-records',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule, MatButtonModule, TranslateModule, DatePipe],
  template: `
    <div class="space-y-6 pb-4 animate-fade-in">

      <!-- Editorial Header -->
      <header class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-1">
        <div>
          <div class="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#009A66] dark:text-emerald-400 mb-1">
            <span>{{ isAr() ? 'السجل الطبي الإلكتروني' : 'Electronic Health Record' }}</span>
            <span *ngIf="patient()?.medicalRecordNumber" class="text-surface-300 dark:text-surface-600">•</span>
            <span *ngIf="patient()?.medicalRecordNumber"
                  class="font-mono text-[11px] px-2 py-0.5 rounded-full bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-300">
              {{ patient()?.medicalRecordNumber }}
            </span>
          </div>
          <h1 class="text-2xl sm:text-3xl font-black text-surface-900 dark:text-white tracking-tight">
            {{ 'PATIENT.RX_TITLE' | translate }}
          </h1>
          <p class="text-xs sm:text-sm text-surface-500 dark:text-surface-400 mt-1">
            {{ 'PATIENT.RX_SUBTITLE' | translate }}
          </p>
        </div>

        <!-- Instant Search -->
        <div *ngIf="!loading() && records().length > 0" class="relative w-full sm:w-72">
          <mat-icon class="absolute start-3 top-1/2 -translate-y-1/2 text-surface-400 !text-[18px] !w-[18px] !h-[18px]">search</mat-icon>
          <input type="search"
                 [ngModel]="search()"
                 (ngModelChange)="search.set($event)"
                 [placeholder]="isAr() ? 'ابحث بالطبيب، التشخيص، أو اسم الدواء...' : 'Search doctor, diagnosis, or medication...'"
                 class="input ps-9 pe-8 !rounded-full">
          <button *ngIf="search()" type="button" (click)="search.set('')"
                  class="absolute end-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-surface-400 hover:text-surface-600">
            <mat-icon class="!text-[16px] !w-4 !h-4">close</mat-icon>
          </button>
        </div>
      </header>

      <!-- Loading Skeletons -->
      <div *ngIf="loading()" class="space-y-4">
        <div *ngFor="let i of [1,2]" class="rounded-[24px] bg-white dark:bg-surface-900 border border-surface-200/80 dark:border-surface-800 p-6 space-y-4">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-3">
              <div class="skeleton w-12 h-12 rounded-2xl"></div>
              <div class="space-y-2">
                <div class="skeleton h-4 w-40 rounded-lg"></div>
                <div class="skeleton h-3 w-24 rounded-lg"></div>
              </div>
            </div>
            <div class="skeleton h-9 w-28 rounded-full"></div>
          </div>
          <div class="grid md:grid-cols-2 gap-3">
            <div class="skeleton h-16 rounded-2xl"></div>
            <div class="skeleton h-16 rounded-2xl"></div>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div *ngIf="!loading() && filteredRecords().length === 0"
           class="rounded-[28px] bg-white dark:bg-surface-900 border border-surface-200/80 dark:border-surface-800 py-16 px-6 text-center">
        <div class="w-16 h-16 rounded-2xl bg-[#E8F8F1] dark:bg-[#132238]/50 text-[#009A66] mx-auto flex items-center justify-center mb-4">
          <mat-icon class="!text-4xl !w-9 !h-9">receipt_long</mat-icon>
        </div>
        <h3 class="text-base font-extrabold text-surface-900 dark:text-white mb-1">{{ 'COMMON.NO_DATA' | translate }}</h3>
        <p class="text-xs text-surface-500">
          {{ isAr() ? 'ستظهر هنا كل الروشتات والتشخيصات الطبية بعد إتمام زياراتك' : 'Your prescriptions and visit diagnoses will appear here after completed visits' }}
        </p>
      </div>

      <!-- Modern Medical Visit & Rx Cards -->
      <div *ngIf="!loading() && filteredRecords().length > 0" class="space-y-5">
        <article *ngFor="let r of filteredRecords(); let i = index"
                 class="rounded-[26px] bg-white dark:bg-surface-900 border border-surface-200/80 dark:border-surface-800 shadow-[0_6px_26px_-10px_rgba(15,23,42,0.08)] overflow-hidden animate-slide-up"
                 [style.animation-delay]="(i * 40) + 'ms'">

          <!-- Top Dark-Tinted Visit Header -->
          <div class="px-5 sm:px-6 py-4 bg-gradient-to-r from-[#132238] via-[#065F46] to-[#009A66] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div class="flex items-center gap-3.5 min-w-0">
              <div class="w-11 h-11 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center font-extrabold text-sm shrink-0">
                {{ initials(r.doctorName) }}
              </div>
              <div class="min-w-0">
                <h2 class="text-base sm:text-lg font-extrabold truncate">{{ r.doctorName }}</h2>
                <div class="text-xs text-emerald-100/90 flex items-center gap-1.5 mt-0.5">
                  <mat-icon class="!text-[14px] !w-3.5 !h-3.5">calendar_today</mat-icon>
                  <span>{{ formatRecordDate(r.recordDate) }}</span>
                </div>
              </div>
            </div>

            <div class="flex flex-wrap items-center gap-2">
              <span *ngIf="r.followUpRequired"
                    class="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-amber-400/20 border border-amber-300/35 text-amber-100 text-xs font-bold">
                <mat-icon class="!text-[15px] !w-4 !h-4">event_repeat</mat-icon>
                <span>{{ 'DOCTOR_PORTAL.FOLLOW_UP_REQUIRED' | translate }}</span>
                <span *ngIf="r.followUpDate">· {{ r.followUpDate | date:'shortDate' }}</span>
              </span>
              <button (click)="downloadRx(r)" type="button"
                      class="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-[#065F46] hover:bg-[#E8F8F1] text-xs font-extrabold shadow-md transition-all">
                <mat-icon class="!text-[16px] !w-4 !h-4">download</mat-icon>
                <span>{{ 'PATIENT.RX_DOWNLOAD_PDF' | translate }}</span>
              </button>
            </div>
          </div>

          <div class="p-5 sm:p-6 space-y-5">
            <!-- Clinical Notes Bento Grid -->
            <div class="grid sm:grid-cols-2 gap-3">
              <div *ngIf="r.diagnosis"
                   class="sm:col-span-2 rounded-2xl bg-[#E8F8F1]/80 dark:bg-[#132238]/30 border border-emerald-200/70 dark:border-emerald-800/50 p-4">
                <div class="text-[11px] font-bold uppercase tracking-wider text-[#065F46] dark:text-emerald-300 mb-1 flex items-center gap-1.5">
                  <mat-icon class="!text-[15px] !w-4 !h-4">clinical_notes</mat-icon>
                  <span>{{ 'DOCTOR_PORTAL.DIAGNOSIS' | translate }}</span>
                </div>
                <div class="text-sm font-bold text-surface-900 dark:text-white leading-relaxed">{{ r.diagnosis }}</div>
              </div>

              <div *ngIf="r.chiefComplaint"
                   class="rounded-2xl bg-surface-50 dark:bg-surface-800/60 border border-surface-100 dark:border-surface-800 p-3.5">
                <div class="text-[11px] font-bold text-surface-400 mb-1">{{ 'DOCTOR_PORTAL.CHIEF_COMPLAINT' | translate }}</div>
                <div class="text-xs sm:text-sm text-surface-700 dark:text-surface-200 leading-relaxed">{{ r.chiefComplaint }}</div>
              </div>

              <div *ngIf="r.symptoms"
                   class="rounded-2xl bg-surface-50 dark:bg-surface-800/60 border border-surface-100 dark:border-surface-800 p-3.5">
                <div class="text-[11px] font-bold text-surface-400 mb-1">{{ 'DOCTOR_PORTAL.SYMPTOMS' | translate }}</div>
                <div class="text-xs sm:text-sm text-surface-700 dark:text-surface-200 leading-relaxed">{{ r.symptoms }}</div>
              </div>

              <div *ngIf="r.treatmentPlan"
                   class="rounded-2xl bg-surface-50 dark:bg-surface-800/60 border border-surface-100 dark:border-surface-800 p-3.5">
                <div class="text-[11px] font-bold text-surface-400 mb-1">{{ 'DOCTOR_PORTAL.TREATMENT_PLAN' | translate }}</div>
                <div class="text-xs sm:text-sm text-surface-700 dark:text-surface-200 leading-relaxed">{{ r.treatmentPlan }}</div>
              </div>

              <div *ngIf="r.investigations"
                   class="rounded-2xl bg-surface-50 dark:bg-surface-800/60 border border-surface-100 dark:border-surface-800 p-3.5">
                <div class="text-[11px] font-bold text-surface-400 mb-1">{{ 'DOCTOR_PORTAL.INVESTIGATIONS' | translate }}</div>
                <div class="text-xs sm:text-sm text-surface-700 dark:text-surface-200 leading-relaxed">{{ r.investigations }}</div>
              </div>

              <div *ngIf="r.notes"
                   class="sm:col-span-2 rounded-2xl bg-surface-50 dark:bg-surface-800/60 border border-surface-100 dark:border-surface-800 p-3.5">
                <div class="text-[11px] font-bold text-surface-400 mb-1">{{ 'DOCTOR_PORTAL.NOTES' | translate }}</div>
                <div class="text-xs sm:text-sm text-surface-700 dark:text-surface-200 leading-relaxed">{{ r.notes }}</div>
              </div>
            </div>

            <!-- Prescriptions Section -->
            <div *ngIf="r.prescriptions.length > 0">
              <div class="flex items-center gap-2 mb-3">
                <span class="w-7 h-7 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                  <mat-icon class="!text-[16px]">medication</mat-icon>
                </span>
                <h4 class="font-extrabold text-sm text-surface-900 dark:text-white">{{ 'DOCTOR_PORTAL.PRESCRIPTIONS' | translate }}</h4>
                <span class="badge badge-success">{{ r.prescriptions.length }}</span>
              </div>

              <div class="grid sm:grid-cols-2 gap-3">
                <div *ngFor="let p of r.prescriptions"
                     class="rounded-2xl p-4 bg-emerald-50/50 dark:bg-emerald-950/25 border border-emerald-200/70 dark:border-emerald-800/50 flex flex-col justify-between gap-2">
                  <div class="flex items-start justify-between gap-2">
                    <div class="font-extrabold text-sm text-emerald-900 dark:text-emerald-200">{{ p.medicationName }}</div>
                    <span *ngIf="p.dosage" class="px-2 py-0.5 rounded-lg bg-white dark:bg-surface-900 border border-emerald-200 dark:border-emerald-800 text-[11px] font-bold text-emerald-700 dark:text-emerald-300 shrink-0">
                      {{ p.dosage }}
                    </span>
                  </div>
                  <div class="flex flex-wrap items-center gap-1.5 text-[11px] text-surface-600 dark:text-surface-300">
                    <span *ngIf="p.frequency" class="px-2 py-0.5 rounded-md bg-white/80 dark:bg-surface-900/60 font-semibold">{{ p.frequency }}</span>
                    <span *ngIf="p.duration" class="px-2 py-0.5 rounded-md bg-white/80 dark:bg-surface-900/60 font-semibold">{{ p.duration }}</span>
                  </div>
                  <div *ngIf="p.instructions" class="text-xs text-emerald-800/80 dark:text-emerald-300/80 pt-1 border-t border-emerald-200/50 dark:border-emerald-800/40">
                    {{ p.instructions }}
                  </div>
                </div>
              </div>
            </div>

            <!-- Attachments Section -->
            <div class="pt-4 border-t border-surface-100 dark:border-surface-800">
              <div class="flex items-center justify-between gap-2 mb-3">
                <h4 class="font-extrabold text-sm text-surface-900 dark:text-white flex items-center gap-2">
                  <mat-icon class="!text-[18px] text-surface-400">attach_file</mat-icon>
                  <span>{{ 'DOCTOR_PORTAL.ATTACHMENTS' | translate }}</span>
                </h4>
                <label class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-800 hover:border-[#009A66] text-xs font-bold text-surface-700 dark:text-surface-200 cursor-pointer transition-colors">
                  <mat-icon class="!text-[16px] text-[#009A66]">upload_file</mat-icon>
                  <span>{{ uploadingRecordId() === r.id ? (isAr() ? 'جاري الرفع...' : 'Uploading...') : (isAr() ? 'رفع تحليل أو أشعة' : 'Upload Lab / X-Ray') }}</span>
                  <input type="file" class="hidden" accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx"
                         [disabled]="uploadingRecordId() === r.id"
                         (change)="onPatientFileSelected(r, $event)">
                </label>
              </div>

              <div *ngIf="r.attachments.length === 0" class="text-xs text-surface-400">
                {{ isAr() ? 'لا توجد مرفقات أو تحاليل مرفوعة بعد' : 'No lab results or attachments uploaded yet.' }}
              </div>
              <div *ngIf="r.attachments.length > 0" class="grid sm:grid-cols-2 gap-2">
                <a *ngFor="let a of r.attachments" [href]="a.fileUrl" target="_blank" rel="noopener"
                   class="flex items-center gap-2.5 p-2.5 rounded-xl border border-surface-200/70 dark:border-surface-700 hover:border-[#009A66] hover:bg-[#E8F8F1]/50 dark:hover:bg-surface-800 transition text-xs">
                  <span class="w-8 h-8 rounded-lg bg-surface-100 dark:bg-surface-800 text-[#065F46] dark:text-emerald-300 flex items-center justify-center shrink-0">
                    <mat-icon class="!text-[18px]">description</mat-icon>
                  </span>
                  <span class="flex-1 font-semibold text-surface-800 dark:text-surface-100 truncate">{{ a.fileName }}</span>
                  <span class="text-[11px] text-surface-400 shrink-0">{{ (a.fileSize / 1024).toFixed(1) }} KB</span>
                </a>
              </div>
            </div>
          </div>
        </article>
      </div>
    </div>
  `
})
export class MedicalRecordsComponent implements OnInit {
  private data = inject(DataService);
  private toast = inject(ToastService);
  private lang = inject(LanguageService);
  private translate = inject(TranslateService);

  loading = signal(true);
  patient = signal<PatientDto | null>(null);
  records = signal<MedicalRecordDto[]>([]);
  uploadingRecordId = signal<number | null>(null);
  search = signal('');

  isAr = computed(() => this.lang.currentLang() === 'ar');

  filteredRecords = computed(() => {
    const q = this.search().trim().toLowerCase();
    if (!q) return this.records();
    return this.records().filter(r =>
      (r.doctorName || '').toLowerCase().includes(q) ||
      (r.diagnosis || '').toLowerCase().includes(q) ||
      (r.chiefComplaint || '').toLowerCase().includes(q) ||
      (r.prescriptions || []).some(p => (p.medicationName || '').toLowerCase().includes(q))
    );
  });

  initials(name: string): string {
    return (name || '?').split(' ').filter(Boolean).map(x => x[0]).join('').slice(0, 2).toUpperCase();
  }

  formatRecordDate(iso: string): string {
    return new Date(iso).toLocaleDateString(this.isAr() ? 'ar-EG' : 'en-US', {
      weekday: 'short', day: 'numeric', month: 'long', year: 'numeric'
    });
  }

  onPatientFileSelected(record: MedicalRecordDto, event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    this.uploadingRecordId.set(record.id);
    this.data.uploadMedicalRecordAttachment(record.id, file, 'Uploaded by patient').subscribe({
      next: res => {
        this.uploadingRecordId.set(null);
        input.value = '';
        if (res.success && res.data) {
          this.records.update(list => list.map(r => r.id === record.id
            ? { ...r, attachments: [...r.attachments, res.data!] }
            : r));
          this.toast.success(this.isAr() ? 'تم رفع الملف بنجاح' : 'File uploaded successfully.');
        }
      },
      error: err => {
        this.uploadingRecordId.set(null);
        input.value = '';
        this.toast.error(err?.error?.message || (this.isAr() ? 'فشل رفع الملف' : 'Upload failed.'));
      }
    });
  }

  ngOnInit() {
    this.data.getPatientMe().subscribe({
      next: p => {
        this.patient.set(p);
        this.data.getMedicalRecords(p.id).subscribe({
          next: r => { this.records.set(r); this.loading.set(false); },
          error: () => this.loading.set(false)
        });
      },
      error: () => this.loading.set(false)
    });
  }

  /**
   * Render a single prescription (medical visit) as a PDF and download it.
   *
   * Approach: We off-screen render a fully-styled HTML template using
   * `html2canvas`, which captures every browser font (including right-to-left
   * Arabic glyphs) correctly. The resulting canvas is then embedded as an
   * image in `jsPDF`, preserving the same RTL/LTR layout the user sees on
   * screen. This avoids relying on jsPDF's built-in fonts which lack Arabic
   * support and would otherwise produce mojibake.
   *
   * Filename: RX_{MRN}_{visitDate}.pdf
   */
  async downloadRx(r: MedicalRecordDto): Promise<void> {
    const lang = this.translate.currentLang || 'en';
    const isArabic = lang.startsWith('ar');

    const t = (key: string) => this.translate.instant(key);
    const dir = isArabic ? 'rtl' : 'ltr';
    const locale = isArabic ? 'ar-EG' : 'en-US';

    const escape = (s: string) => (s ?? '')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

    const p = this.patient();
    const dateStr = new Date(r.recordDate).toLocaleString(locale, { dateStyle: 'full', timeStyle: 'short' });

    const sections = [
      ['CHIEF_COMPLAINT', r.chiefComplaint],
      ['DIAGNOSIS', r.diagnosis],
      ['SYMPTOMS', r.symptoms],
      ['TREATMENT_PLAN', r.treatmentPlan],
      ['INVESTIGATIONS', r.investigations],
      ['NOTES', r.notes],
    ] as const;

    const sectionsHtml = sections
      .filter(([, v]) => !!v)
      .map(([key, v]) => `
        <div class="section">
          <div class="section-title">${escape(t(`DOCTOR_PORTAL.${key}`))}</div>
          <div class="section-body">${escape(v || '')}</div>
        </div>`).join('');

    const prescriptionHtml = (r.prescriptions?.length ?? 0) > 0
      ? `<div class="section">
           <div class="section-title rx-title">${escape(t('PATIENT.RX_PRESCRIPTIONS'))}</div>
           ${r.prescriptions!.map((p, idx) => `
             <div class="rx">
               <div class="rx-name"><span class="rx-idx">${idx + 1}.</span> ${escape(p.medicationName)}</div>
               <ul class="rx-meta">
                 ${p.dosage ? `<li><span class="meta-key">${escape(t('DOCTOR_PORTAL.DOSAGE'))}</span><span class="meta-val">${escape(p.dosage)}</span></li>` : ''}
                 ${p.frequency ? `<li><span class="meta-key">${escape(t('DOCTOR_PORTAL.FREQUENCY'))}</span><span class="meta-val">${escape(p.frequency)}</span></li>` : ''}
                 ${p.duration ? `<li><span class="meta-key">${escape(t('DOCTOR_PORTAL.DURATION'))}</span><span class="meta-val">${escape(p.duration)}</span></li>` : ''}
                 ${p.route ? `<li><span class="meta-key">${escape(t('DOCTOR_PORTAL.ROUTE') || 'Route')}</span><span class="meta-val">${escape(p.route)}</span></li>` : ''}
                 ${p.quantity != null ? `<li><span class="meta-key">Quantity</span><span class="meta-val">${p.quantity}</span></li>` : ''}
               </ul>
               ${p.instructions ? `<div class="rx-instructions">${escape(p.instructions)}</div>` : ''}
             </div>`).join('')}
         </div>`
      : '';

    const followupHtml = r.followUpRequired
      ? `<div class="followup">
           <span class="followup-icon">⚠</span>
           <span>${escape(t('PATIENT.RX_FOLLOWUP'))}${r.followUpDate ? ' — ' + new Date(r.followUpDate).toLocaleDateString(locale) : ''}</span>
         </div>`
      : '';

    // Scoped HTML fragment (never injects global `*` or `html, body` CSS into the live page).
    const html = `
      <style>
        #rxSheet, #rxSheet * { box-sizing: border-box; margin: 0; padding: 0; }
        #rxSheet { width: 794px; padding: 40px 48px 56px; background: #ffffff; color: #0f172a; font-family: ${isArabic ? "'Cairo', 'Tajawal', 'Segoe UI', 'Helvetica Neue', Arial, sans-serif" : "'Inter', 'Segoe UI', 'Helvetica Neue', Arial, sans-serif"}; font-size: 13px; line-height: 1.5; }
        #rxSheet .header { display: flex; justify-content: space-between; align-items: center; padding: 16px 20px; background: linear-gradient(90deg, #145391 0%, #1d6fb8 100%); color: #ffffff; border-radius: 10px; margin-bottom: 24px; }
        #rxSheet .header .brand { font-size: 26px; font-weight: 700; letter-spacing: 1px; }
        #rxSheet .header .tagline { font-size: 12px; opacity: 0.85; ${isArabic ? 'text-align: left;' : 'text-align: right;'} }
        #rxSheet .title { text-align: center; font-size: 20px; font-weight: 700; letter-spacing: 2px; color: #145391; margin-bottom: 16px; padding-bottom: 12px; border-bottom: 2px solid #145391; }
        #rxSheet .summary { display: grid; grid-template-columns: 1fr 1fr; gap: 6px 24px; background: #f1f5f9; border-radius: 10px; padding: 14px 18px; margin-bottom: 22px; }
        #rxSheet .summary .row { display: flex; gap: 8px; }
        #rxSheet .summary .key { font-weight: 600; color: #475569; min-width: 110px; }
        #rxSheet .summary .val { color: #0f172a; }
        #rxSheet .section { margin-bottom: 18px; }
        #rxSheet .section-title { font-size: 14px; font-weight: 700; color: #145391; margin-bottom: 6px; padding-${isArabic ? 'right' : 'left'}: 10px; border-${isArabic ? 'right' : 'left'}: 3px solid #145391; }
        #rxSheet .rx-title { font-size: 16px; margin-top: 8px; }
        #rxSheet .section-body { background: #f8fafc; border-radius: 8px; padding: 10px 14px; color: #1e293b; white-space: pre-wrap; }
        #rxSheet .rx { background: #ecfdf5; border: 1px solid #a7f3d0; border-radius: 8px; padding: 12px 16px; margin-bottom: 10px; }
        #rxSheet .rx-name { font-weight: 700; color: #047857; font-size: 14px; margin-bottom: 6px; }
        #rxSheet .rx-idx { color: #145391; margin-${isArabic ? 'left' : 'right'}: 6px; }
        #rxSheet .rx-meta { list-style: none; padding: 0; margin: 6px 0; display: grid; grid-template-columns: 1fr 1fr; gap: 4px 16px; }
        #rxSheet .rx-meta li { display: flex; gap: 6px; font-size: 12px; }
        #rxSheet .meta-key { color: #64748b; min-width: 80px; font-weight: 600; }
        #rxSheet .meta-val { color: #1e293b; }
        #rxSheet .rx-instructions { margin-top: 8px; font-size: 12px; color: #065f46; background: #d1fae5; border-radius: 6px; padding: 8px 12px; }
        #rxSheet .followup { margin-top: 18px; padding: 12px 16px; background: #fff7ed; border: 1px solid #fed7aa; border-radius: 8px; color: #9a3412; font-weight: 600; display: flex; gap: 8px; align-items: center; }
        #rxSheet .followup-icon { font-size: 18px; }
        #rxSheet .footer { margin-top: 28px; padding-top: 12px; border-top: 1px dashed #cbd5e1; display: flex; justify-content: space-between; font-size: 10px; color: #94a3b8; }
        #rxSheet .footer .mrn { font-family: 'Courier New', monospace; }
      </style>
      <div class="sheet" id="rxSheet" dir="${dir}" lang="${lang}">
      <div class="header">
        <div>
          <div class="brand">Shefaa</div>
          <div style="font-size:11px;opacity:0.85;">${isArabic ? 'منصة إدارة المنشآت الطبية الذكية' : 'Smart Medical Facilities Platform'}</div>
        </div>
        <div class="tagline">${isArabic ? 'روشتة طبية' : 'Medical Prescription'}</div>
      </div>

      <div class="title">${escape(t('PATIENT.RX_TITLE'))}</div>

      <div class="summary">
        <div class="row"><span class="key">${escape(t('PATIENT.RX_PATIENT'))}</span><span class="val">${escape(p?.fullName || '—')}</span></div>
        <div class="row"><span class="key">${escape(t('PATIENT.RX_MRN'))}</span><span class="val mrn">${escape(p?.medicalRecordNumber || '—')}</span></div>
        <div class="row"><span class="key">${escape(t('PATIENT.RX_DOCTOR'))}</span><span class="val">${escape(r.doctorName || '—')}</span></div>
        <div class="row"><span class="key">${escape(t('PATIENT.RX_DATE'))}</span><span class="val">${escape(dateStr)}</span></div>
      </div>

      ${sectionsHtml}
      ${prescriptionHtml}
      ${followupHtml}

      <div class="footer">
        <span>Shefaa · ${escape(t('NAV.APPOINTMENTS') || 'Appointments')} · ${escape(p?.medicalRecordNumber || '')}</span>
        <span>${isArabic ? 'صفحة' : 'Page'} <span class="pagenum"></span></span>
      </div>
    </div>`;

    // Lazy-load heavy PDF dependencies only when the user clicks Download.
    const [{ default: jsPDF }, { default: html2canvas }] = await Promise.all([
      import('jspdf'),
      import('html2canvas'),
    ]);

    // Mount the rendered sheet off-screen.
    const container = document.createElement('div');
    container.style.position = 'fixed';
    container.style.left = '-10000px';
    container.style.top = '0';
    container.style.background = '#ffffff';
    container.style.zIndex = '-1';
    container.innerHTML = html;
    document.body.appendChild(container);

    try {
      // Wait one frame for layout to settle before screenshotting.
      await new Promise(r => setTimeout(r, 60));
      const target = container.querySelector<HTMLElement>('#rxSheet')!;

      const canvas = await html2canvas(target, {
        scale: 2,
        backgroundColor: '#ffffff',
        useCORS: true,
        logging: false,
        windowWidth: target.scrollWidth,
        windowHeight: target.scrollHeight,
      });

      const imgWidth = canvas.width;
      const imgHeight = canvas.height;
      const a4WidthMm = 210;
      const a4HeightMm = 297;
      const ratio = a4WidthMm / imgWidth;
      const pageHeightMm = imgHeight * ratio;

      const pdf = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });

      if (pageHeightMm <= a4HeightMm) {
        pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, a4WidthMm, pageHeightMm, undefined, 'FAST');
      } else {
        // Multi-page support: slice the rendered canvas cleanly across A4 pages.
        let yOffset = 0;
        let pageIndex = 1;
        while (yOffset < imgHeight) {
          if (pageIndex > 1) pdf.addPage();
          const sliceHeightPx = Math.min(imgHeight - yOffset, a4HeightMm / ratio);
          const slice = document.createElement('canvas');
          slice.width = imgWidth;
          slice.height = sliceHeightPx;
          const ctx = slice.getContext('2d')!;
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, imgWidth, sliceHeightPx);
          ctx.drawImage(canvas, 0, -yOffset);
          pdf.addImage(slice.toDataURL('image/png'), 'PNG', 0, 0, a4WidthMm, sliceHeightPx * ratio, undefined, 'FAST');
          yOffset += sliceHeightPx;
          pageIndex++;
        }
      }

      // Update page numbers on every page's footer
      const totalPages = pdf.getNumberOfPages();
      for (let i = 1; i <= totalPages; i++) {
        pdf.setPage(i);
        pdf.setFontSize(8);
        pdf.setTextColor(148, 163, 184);
        pdf.text(`${i} / ${totalPages}`, a4WidthMm - 15, a4HeightMm - 8, { align: 'right' });
      }

      const mrn = (p?.medicalRecordNumber || 'patient').replace(/[^a-zA-Z0-9_-]/g, '_');
      const stamp = new Date(r.recordDate).toISOString().slice(0, 10);
      pdf.save(`RX_${mrn}_${stamp}.pdf`);

      this.toast.success(this.translate.instant('PATIENT.RX_DOWNLOADED'));
    } finally {
      // Clean up the off-screen DOM.
      document.body.removeChild(container);
    }
  }
}