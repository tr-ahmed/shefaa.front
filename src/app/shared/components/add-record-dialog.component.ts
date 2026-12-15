import { Component, Inject, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { DataService } from '../../core/services/data.service';
import { AppointmentDto, PrescriptionDto } from '../../core/models';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, MatDialogModule, MatButtonModule, MatIconModule, MatFormFieldModule, MatInputModule, MatCheckboxModule, TranslateModule],
  template: `
    <div class="p-4 sm:p-6">
      <div class="flex items-start justify-between gap-3 mb-4 pb-3 border-b border-surface-100 dark:border-surface-700/80">
        <div class="flex items-center gap-3 min-w-0">
          <div class="w-10 h-10 rounded-xl bg-primary-50 dark:bg-primary-950/60 text-primary-600 dark:text-primary-300 flex items-center justify-center shrink-0">
            <mat-icon>medical_information</mat-icon>
          </div>
          <div class="min-w-0">
            <h2 class="text-base sm:text-lg font-bold text-surface-900 dark:text-surface-50 truncate">{{ 'DOCTOR_PORTAL.RECORD_TITLE' | translate }}</h2>
            <p class="text-xs sm:text-sm text-surface-500 dark:text-surface-400 truncate">{{ data.patientName }} · {{ data.scheduledStart | date:'medium' }}</p>
          </div>
        </div>
        <button type="button" mat-dialog-close class="w-8 h-8 rounded-lg flex items-center justify-center text-surface-500 hover:bg-surface-100 dark:text-surface-400 dark:hover:bg-surface-700 transition-colors shrink-0">
          <mat-icon class="!text-xl">close</mat-icon>
        </button>
      </div>

      <form [formGroup]="form" class="space-y-3.5 max-h-[62vh] overflow-y-auto pe-1">
        <div>
          <label class="label">{{ 'DOCTOR_PORTAL.CHIEF_COMPLAINT' | translate }} <span class="text-red-500">*</span></label>
          <textarea formControlName="chiefComplaint" rows="2" class="input"
                    [class.input-error]="submitted() && !hasClinicalSummary()"></textarea>
        </div>
        <div>
          <label class="label">{{ 'DOCTOR_PORTAL.DIAGNOSIS' | translate }} <span class="text-red-500">*</span></label>
          <textarea formControlName="diagnosis" rows="2" class="input"
                    [class.input-error]="submitted() && !hasClinicalSummary()"></textarea>
          <p *ngIf="submitted() && !hasClinicalSummary()" class="field-error">
            <mat-icon class="!text-sm !w-3.5 !h-3.5">error_outline</mat-icon>
            <span>{{ isAr ? 'يرجى إدخال الشكوى الرئيسية أو التشخيص على الأقل' : 'Please enter at least the chief complaint or diagnosis' }}</span>
          </p>
        </div>
        <div class="grid sm:grid-cols-2 gap-3">
          <div>
            <label class="label">{{ 'DOCTOR_PORTAL.SYMPTOMS' | translate }}</label>
            <textarea formControlName="symptoms" rows="2" class="input"></textarea>
          </div>
          <div>
            <label class="label">{{ 'DOCTOR_PORTAL.TREATMENT_PLAN' | translate }}</label>
            <textarea formControlName="treatmentPlan" rows="2" class="input"></textarea>
          </div>
        </div>
        <div>
          <label class="label">{{ 'DOCTOR_PORTAL.INVESTIGATIONS' | translate }}</label>
          <textarea formControlName="investigations" rows="2" class="input"></textarea>
        </div>

        <!-- Prescriptions Section -->
        <div class="border-t border-surface-100 dark:border-surface-700 pt-3.5">
          <div class="flex items-center justify-between gap-2 mb-2.5">
            <div class="flex items-center gap-2">
              <h3 class="font-bold text-sm text-surface-900 dark:text-surface-50">{{ 'DOCTOR_PORTAL.PRESCRIPTIONS' | translate }}</h3>
              <span *ngIf="prescriptions.length > 0" class="badge badge-info">{{ prescriptions.length }}</span>
            </div>
            <button type="button" (click)="addPrescription()" class="btn-secondary btn-sm">
              <mat-icon class="!text-base !w-4 !h-4">add</mat-icon>
              <span>{{ 'DOCTOR_PORTAL.ADD_PRESCRIPTION' | translate }}</span>
            </button>
          </div>

          <div *ngFor="let p of prescriptions; let i = index" class="p-3.5 mb-2.5 rounded-xl border border-surface-200/80 dark:border-surface-700 bg-surface-50/70 dark:bg-surface-800/60 space-y-2.5">
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              <input [(ngModel)]="p.medicationName" [ngModelOptions]="{standalone:true}" placeholder="{{ 'DOCTOR_PORTAL.MEDICATION' | translate }}" class="input text-sm">
              <input [(ngModel)]="p.dosage" [ngModelOptions]="{standalone:true}" placeholder="{{ 'DOCTOR_PORTAL.DOSAGE' | translate }}" class="input text-sm">
              <input [(ngModel)]="p.frequency" [ngModelOptions]="{standalone:true}" placeholder="{{ 'DOCTOR_PORTAL.FREQUENCY' | translate }}" class="input text-sm">
              <input [(ngModel)]="p.duration" [ngModelOptions]="{standalone:true}" placeholder="{{ 'DOCTOR_PORTAL.DURATION' | translate }}" class="input text-sm">
            </div>

            <!-- Quick-pick chips for fast prescription entry -->
            <div class="flex flex-wrap items-center gap-1.5">
              <button *ngFor="let f of frequencyPresets" type="button" (click)="p.frequency = f"
                      class="px-2 py-0.5 rounded-lg text-[11px] font-medium border transition-colors"
                      [ngClass]="p.frequency === f
                        ? 'bg-primary-600 text-white border-primary-600'
                        : 'bg-white dark:bg-surface-900 text-surface-600 dark:text-surface-300 border-surface-200 dark:border-surface-700 hover:border-primary-400'">
                {{ f }}
              </button>
              <span class="text-surface-300 dark:text-surface-600 text-xs">|</span>
              <button *ngFor="let d of durationPresets" type="button" (click)="p.duration = d"
                      class="px-2 py-0.5 rounded-lg text-[11px] font-medium border transition-colors"
                      [ngClass]="p.duration === d
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-white dark:bg-surface-900 text-surface-600 dark:text-surface-300 border-surface-200 dark:border-surface-700 hover:border-emerald-400'">
                {{ d }}
              </button>
            </div>

            <div class="flex justify-between items-center gap-2">
              <input [(ngModel)]="p.instructions" [ngModelOptions]="{standalone:true}" placeholder="{{ 'DOCTOR_PORTAL.INSTRUCTIONS' | translate }}" class="input text-sm flex-1">
              <button type="button" (click)="removePrescription(i)" aria-label="Remove prescription"
                      class="p-2 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors shrink-0">
                <mat-icon class="!text-xl">delete_outline</mat-icon>
              </button>
            </div>
          </div>
        </div>

        <!-- Follow-up -->
        <div class="flex flex-col sm:flex-row sm:items-start gap-3 pt-1">
          <label class="toggle-card flex-1">
            <span class="text-sm font-medium text-surface-700 dark:text-surface-200">{{ 'DOCTOR_PORTAL.FOLLOW_UP_REQUIRED' | translate }}</span>
            <input type="checkbox" formControlName="followUpRequired" class="w-5 h-5 rounded">
          </label>
          <div *ngIf="form.get('followUpRequired')?.value" class="sm:w-[210px]">
            <input type="date" formControlName="followUpDate" [min]="todayDate" class="input"
                   [class.input-error]="submitted() && !form.get('followUpDate')?.value">
            <p *ngIf="submitted() && !form.get('followUpDate')?.value" class="field-error">
              <mat-icon class="!text-sm !w-3.5 !h-3.5">error_outline</mat-icon>
              <span>{{ 'COMMON.FIELD_REQUIRED' | translate }}</span>
            </p>
          </div>
        </div>

        <div *ngIf="error()" class="error-box flex items-center gap-2">
          <mat-icon class="!text-lg !w-[18px] !h-[18px] shrink-0">error_outline</mat-icon>
          <span>{{ error() }}</span>
        </div>
      </form>

      <div class="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 mt-4 pt-4 border-t border-surface-100 dark:border-surface-700/80">
        <button type="button" mat-dialog-close class="btn-secondary w-full sm:w-auto">{{ 'COMMON.CANCEL' | translate }}</button>
        <button type="button" (click)="save()" [disabled]="loading()" class="btn-primary w-full sm:w-auto">
          <span *ngIf="loading()" class="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
          <span>{{ 'COMMON.SAVE' | translate }} · {{ 'STATUS.Completed' | translate }}</span>
        </button>
      </div>
    </div>
  `
})
export class AddRecordDialogComponent {
  private fb = inject(FormBuilder);
  private dataSvc = inject(DataService);
  private snack = inject(MatSnackBar);
  private translate = inject(TranslateService);
  private dialogRef = inject(MatDialogRef<AddRecordDialogComponent>);

  loading = signal(false);
  submitted = signal(false);
  error = signal<string | null>(null);
  prescriptions: Partial<PrescriptionDto>[] = [];
  todayDate = new Date().toISOString().split('T')[0];

  form = this.fb.nonNullable.group({
    chiefComplaint: [''],
    diagnosis: [''],
    symptoms: [''],
    treatmentPlan: [''],
    investigations: [''],
    notes: [''],
    followUpRequired: [false],
    followUpDate: ['']
  });

  constructor(@Inject(MAT_DIALOG_DATA) public data: AppointmentDto) {}

  get isAr(): boolean {
    return this.translate.currentLang === 'ar';
  }

  get frequencyPresets(): string[] {
    return this.isAr
      ? ['1×3 بعد الأكل', '1×2 يومياً', 'قرص مساءً', 'قبل الأكل', 'عند اللزوم']
      : ['3x daily after meals', '2x daily', 'Once at night', 'Before meals', 'As needed'];
  }

  get durationPresets(): string[] {
    return this.isAr
      ? ['3 أيام', '5 أيام', '7 أيام', '14 يوم', 'شهر']
      : ['3 days', '5 days', '7 days', '14 days', '1 month'];
  }

  hasClinicalSummary(): boolean {
    const v = this.form.getRawValue();
    return Boolean(v.chiefComplaint.trim() || v.diagnosis.trim());
  }

  addPrescription() {
    this.prescriptions.push({ medicationName: '', dosage: '', frequency: '', duration: '', instructions: '', refillAllowed: false });
  }

  removePrescription(i: number) {
    this.prescriptions.splice(i, 1);
  }

  save() {
    this.submitted.set(true);
    this.error.set(null);

    if (!this.hasClinicalSummary()) {
      return;
    }
    if (this.form.value.followUpRequired && !this.form.value.followUpDate) {
      return;
    }

    this.loading.set(true);
    const body = {
      ...this.form.getRawValue(),
      followUpDate: this.form.value.followUpRequired ? this.form.value.followUpDate : null,
      prescriptions: this.prescriptions.filter(p => p.medicationName?.trim()).map(p => ({
        medicationName: p.medicationName,
        dosage: p.dosage,
        frequency: p.frequency,
        duration: p.duration,
        instructions: p.instructions,
        quantity: p.quantity ?? null,
        refillAllowed: p.refillAllowed ?? false
      }))
    };
    this.dataSvc.createMedicalRecord({ appointmentId: this.data.id, ...body }).subscribe({
      next: () => {
        this.loading.set(false);
        this.snack.open(this.translate.instant('DOCTOR_PORTAL.RECORD_SAVED'), this.translate.instant('COMMON.OK'), { duration: 2500 });
        this.dialogRef.close(true);
      },
      error: err => {
        this.loading.set(false);
        this.error.set(err.error?.message || this.translate.instant('ADMIN.CLINIC_STAFF.SAVE_FAILED'));
      }
    });
  }
}
