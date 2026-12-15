import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { TranslateModule } from '@ngx-translate/core';
import { DataService } from '../../core/services/data.service';
import { MedicalRecordDto } from '../../core/models';

@Component({
  selector: 'app-doctor-records',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatButtonModule, TranslateModule],
  template: `
    <div class="page-header animate-fade-in">
      <div>
        <h1 class="page-title">{{ 'NAV.PATIENT_RECORDS' | translate }}</h1>
        <p class="page-subtitle">{{ 'DOCTOR_PORTAL.RECORDS_SUBTITLE' | translate }}</p>
      </div>
    </div>

    <!-- Loading Skeleton -->
    <div *ngIf="loading()" class="space-y-4">
      <div *ngFor="let i of [1,2,3]" class="card p-5">
        <div class="flex items-center gap-4">
          <div class="flex-1 space-y-3">
            <div class="skeleton w-40 h-5 rounded"></div>
            <div class="skeleton w-28 h-3 rounded"></div>
          </div>
          <div class="skeleton w-6 h-6 rounded"></div>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div *ngIf="!loading() && records().length === 0" class="empty-state card animate-fade-in">
      <div class="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-700 flex items-center justify-center mb-4">
        <mat-icon class="!w-8 !h-8 text-slate-300 dark:text-slate-500">folder_open</mat-icon>
      </div>
      <p class="font-medium text-surface-500 dark:text-surface-400">{{ 'COMMON.NO_DATA' | translate }}</p>
    </div>

    <!-- Record Cards -->
    <div *ngIf="!loading() && records().length > 0" class="space-y-3">
      <details *ngFor="let r of records(); let i = index"
               class="card overflow-hidden animate-slide-up group"
               [style.animation-delay]="(i * 40) + 'ms'">
        <summary class="cursor-pointer flex items-center justify-between p-5 list-none select-none hover:bg-surface-50 dark:hover:bg-surface-800/50 transition-colors">
          <div class="flex items-center gap-4">
            <div class="w-11 h-11 rounded-xl bg-gradient-to-br from-primary-500 to-primary-600 text-white flex items-center justify-center text-sm font-bold shrink-0 shadow-sm">
              {{ r.patientName.charAt(0) }}
            </div>
            <div>
              <div class="font-semibold text-surface-900 dark:text-white">{{ r.patientName }}</div>
              <div class="text-sm text-surface-500 dark:text-surface-400">{{ r.recordDate | date:'mediumDate' }}</div>
            </div>
          </div>
          <div class="flex items-center gap-2">
            <span *ngIf="r.prescriptions?.length" class="badge badge-success hidden sm:inline-flex">
              <mat-icon class="!w-3 !h-3 me-0.5">medication</mat-icon>
              {{ r.prescriptions.length }}
            </span>
            <button type="button" (click)="$event.stopPropagation(); printPrescription(r)"
                    class="btn-secondary btn-sm !py-1 !px-2.5 text-xs">
              <mat-icon class="!text-[15px]">print</mat-icon> Print Rx
            </button>
            <mat-icon class="!w-5 !h-5 text-surface-400 dark:text-surface-500 transition-transform duration-200 group-open:rotate-180">expand_more</mat-icon>
          </div>
        </summary>

        <div class="px-5 pb-5 border-t border-surface-100 dark:border-surface-700">
          <div class="grid md:grid-cols-2 gap-4 text-sm pt-4">
            <div *ngIf="r.chiefComplaint" class="space-y-1">
              <div class="text-xs font-semibold text-surface-400 dark:text-surface-500 uppercase tracking-wider">{{ 'DOCTOR_PORTAL.CHIEF_COMPLAINT' | translate }}</div>
              <div class="text-surface-700 dark:text-surface-300">{{ r.chiefComplaint }}</div>
            </div>
            <div *ngIf="r.diagnosis" class="space-y-1">
              <div class="text-xs font-semibold text-surface-400 dark:text-surface-500 uppercase tracking-wider">{{ 'DOCTOR_PORTAL.DIAGNOSIS' | translate }}</div>
              <div class="text-surface-700 dark:text-surface-300">{{ r.diagnosis }}</div>
            </div>
            <div *ngIf="r.treatmentPlan" class="space-y-1">
              <div class="text-xs font-semibold text-surface-400 dark:text-surface-500 uppercase tracking-wider">{{ 'DOCTOR_PORTAL.TREATMENT_PLAN' | translate }}</div>
              <div class="text-surface-700 dark:text-surface-300">{{ r.treatmentPlan }}</div>
            </div>
            <div *ngIf="r.notes" class="space-y-1">
              <div class="text-xs font-semibold text-surface-400 dark:text-surface-500 uppercase tracking-wider">{{ 'DOCTOR_PORTAL.NOTES' | translate }}</div>
              <div class="text-surface-700 dark:text-surface-300">{{ r.notes }}</div>
            </div>
          </div>

          <!-- Prescriptions -->
          <div *ngIf="r.prescriptions.length > 0" class="mt-4 pt-4 border-t border-surface-100 dark:border-surface-700">
            <div class="flex items-center gap-2 mb-3">
              <mat-icon class="!w-4 !h-4 text-emerald-600 dark:text-emerald-400">medication</mat-icon>
              <span class="text-xs font-semibold text-surface-400 dark:text-surface-500 uppercase tracking-wider">{{ 'DOCTOR_PORTAL.PRESCRIPTIONS' | translate }}</span>
            </div>
            <div class="space-y-2">
              <div *ngFor="let p of r.prescriptions"
                   class="flex items-center gap-3 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-800/40">
                <div class="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-900/40 flex items-center justify-center shrink-0">
                  <mat-icon class="!w-4 !h-4 text-emerald-600 dark:text-emerald-400">medication_liquid</mat-icon>
                </div>
                <div class="flex-1 min-w-0">
                  <span class="font-semibold text-sm text-emerald-800 dark:text-emerald-300">{{ p.medicationName }}</span>
                  <span class="text-xs text-emerald-600 dark:text-emerald-400 ms-2">{{ p.dosage }}</span>
                </div>
                <div class="flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400 shrink-0">
                  <span class="badge badge-success text-[10px] py-0">{{ p.frequency }}</span>
                  <span class="text-emerald-400 dark:text-emerald-500">·</span>
                  <span>{{ p.duration }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </details>
    </div>
  `
})
export class DoctorRecordsComponent implements OnInit {
  private data = inject(DataService);

  loading = signal(true);
  records = signal<MedicalRecordDto[]>([]);

  ngOnInit() {
    this.data.getDoctorMe().subscribe({
      next: doctor => {
        this.data.getDoctorMedicalRecords(doctor.id).subscribe({
          next: records => {
            records.sort((a, b) => new Date(b.recordDate).getTime() - new Date(a.recordDate).getTime());
            this.records.set(records);
            this.loading.set(false);
          },
          error: () => this.loading.set(false)
        });
      },
      error: () => this.loading.set(false)
    });
  }

  printPrescription(r: MedicalRecordDto) {
    const win = window.open('', '_blank', 'width=800,height=900');
    if (!win) return;
    const esc = (s?: string | null) => (s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const meds = (r.prescriptions ?? []).map(p => `
      <tr>
        <td style="padding:8px;border:1px solid #e2e8f0;font-weight:600">${esc(p.medicationName)}</td>
        <td style="padding:8px;border:1px solid #e2e8f0">${esc(p.dosage)}</td>
        <td style="padding:8px;border:1px solid #e2e8f0">${esc(p.frequency)}</td>
        <td style="padding:8px;border:1px solid #e2e8f0">${esc(p.duration)}</td>
        <td style="padding:8px;border:1px solid #e2e8f0">${esc(p.instructions)}</td>
      </tr>`).join('');

    win.document.write(`
      <!doctype html>
      <html>
      <head>
        <title>Prescription - ${esc(r.patientName)}</title>
        <style>
          body { font-family: system-ui, -apple-system, sans-serif; color: #0f172a; padding: 32px; }
          .header { display:flex; justify-content:space-between; border-bottom:2px solid #0A4D68; padding-bottom:16px; margin-bottom:20px; }
          .brand { font-size:22px; font-weight:800; color:#0A4D68; }
          .meta { font-size:13px; color:#475569; margin-bottom:18px; display:grid; grid-template-columns:1fr 1fr; gap:8px; }
          .box { background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; padding:12px; margin-bottom:14px; font-size:14px; }
          table { width:100%; border-collapse:collapse; margin-top:8px; font-size:13px; }
          th { background:#0A4D68; color:white; text-align:left; padding:8px; }
          @media print { button { display:none; } }
        </style>
      </head>
      <body>
        <div class="header">
          <div><div class="brand">Shefaa Smart Clinic</div><div style="font-size:12px;color:#64748b">Official Medical Prescription</div></div>
          <div style="text-align:right;font-size:12px;color:#475569">Record #${r.id}<br>${new Date(r.recordDate).toLocaleDateString()}</div>
        </div>
        <div class="meta">
          <div><strong>Patient:</strong> ${esc(r.patientName)}</div>
          <div><strong>Doctor:</strong> Dr. ${esc(r.doctorName)}</div>
        </div>
        ${r.diagnosis ? `<div class="box"><strong>Diagnosis:</strong> ${esc(r.diagnosis)}</div>` : ''}
        ${r.treatmentPlan ? `<div class="box"><strong>Treatment Plan:</strong> ${esc(r.treatmentPlan)}</div>` : ''}
        ${meds ? `<h3 style="margin:16px 0 6px;color:#0A4D68">Rx / Medications</h3>
          <table><thead><tr><th>Medication</th><th>Dosage</th><th>Frequency</th><th>Duration</th><th>Instructions</th></tr></thead><tbody>${meds}</tbody></table>` : ''}
        ${r.notes ? `<div class="box" style="margin-top:16px"><strong>Notes:</strong> ${esc(r.notes)}</div>` : ''}
        <div style="margin-top:40px;display:flex;justify-content:space-between;font-size:12px;color:#64748b">
          <span>Generated by Shefaa Medical System</span>
          <span>Doctor Signature: ____________________</span>
        </div>
        <script>window.onload = () => { window.print(); };</script>
      </body>
      </html>
    `);
    win.document.close();
  }
}
