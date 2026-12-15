import { Component, DestroyRef, Inject, OnInit, inject, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { DataService } from '../../core/services/data.service';
import { AuthService } from '../../core/services/auth.service';
import { RealtimeService } from '../../core/services/realtime.service';
import { AppointmentDto, ChatMessageDto } from '../../core/models';

@Component({
  selector: 'app-appointment-chat-dialog',
  standalone: true,
  imports: [CommonModule, FormsModule, DatePipe, MatDialogModule, MatIconModule, MatButtonModule],
  template: `
    <div class="flex flex-col h-[520px] max-h-[85vh] w-full max-w-lg bg-white dark:bg-surface-900">
      <div class="px-5 py-4 border-b border-surface-200 dark:border-surface-800 flex items-center justify-between gap-3">
        <div class="min-w-0">
          <h2 class="text-base font-bold text-surface-900 dark:text-white truncate">
            {{ isDoctor() ? data.appointment.patientName : data.appointment.doctorName }}
          </h2>
          <p class="text-xs text-surface-500 dark:text-surface-400">
            #{{ data.appointment.confirmationCode }} · {{ data.appointment.clinicName }}
          </p>
        </div>
        <div class="flex items-center gap-2">
          <a *ngIf="data.appointment.isTelemedicine && data.appointment.telemedicineUrl"
             [href]="data.appointment.telemedicineUrl" target="_blank" rel="noopener"
             class="btn-primary btn-sm !py-1.5 !px-3 text-xs">
            <mat-icon class="!text-[16px]">videocam</mat-icon>
            <span>Video Call</span>
          </a>
          <button mat-icon-button (click)="dialogRef.close()">
            <mat-icon>close</mat-icon>
          </button>
        </div>
      </div>

      <div class="flex-1 overflow-y-auto p-4 space-y-3 bg-surface-50/60 dark:bg-surface-950/40">
        <div *ngIf="loading()" class="text-center text-sm text-surface-400 py-8">Loading messages...</div>
        <div *ngIf="!loading() && messages().length === 0" class="text-center text-sm text-surface-400 py-10">
          <mat-icon class="!text-3xl mb-2 opacity-60">chat_bubble_outline</mat-icon>
          <p>No messages yet. Start the conversation below.</p>
        </div>

        <div *ngFor="let m of messages()" class="flex"
             [ngClass]="m.senderUserId === currentUserId() ? 'justify-end' : 'justify-start'">
          <div class="max-w-[78%] rounded-2xl px-3.5 py-2.5 text-sm shadow-sm"
               [ngClass]="m.senderUserId === currentUserId()
                 ? 'bg-primary-600 text-white rounded-ee-sm'
                 : 'bg-white dark:bg-surface-800 text-surface-900 dark:text-surface-100 border border-surface-200 dark:border-surface-700 rounded-es-sm'">
            <div class="text-[11px] font-semibold opacity-75 mb-0.5">{{ m.senderName }}</div>
            <div class="whitespace-pre-wrap break-words">{{ m.content }}</div>
            <div class="text-[10px] opacity-70 mt-1 text-end">{{ m.createdAt | date:'shortTime' }}</div>
          </div>
        </div>
      </div>

      <form (ngSubmit)="send()" class="p-3 border-t border-surface-200 dark:border-surface-800 flex items-center gap-2">
        <input [(ngModel)]="draft" name="draft" type="text" class="input flex-1"
               placeholder="Write a message..." [disabled]="sending()" autocomplete="off">
        <button type="submit" [disabled]="sending() || !draft.trim()" class="btn-primary !px-4 !py-2.5">
          <mat-icon class="!text-[18px]">send</mat-icon>
        </button>
      </form>
    </div>
  `
})
export class AppointmentChatDialogComponent implements OnInit {
  private dataSvc = inject(DataService);
  private auth = inject(AuthService);
  private realtime = inject(RealtimeService);
  private destroyRef = inject(DestroyRef);

  loading = signal(true);
  sending = signal(false);
  messages = signal<ChatMessageDto[]>([]);
  draft = '';

  currentUserId = () => this.auth.user()?.id ?? '';
  isDoctor = () => this.auth.hasRole('Doctor');

  constructor(
    public dialogRef: MatDialogRef<AppointmentChatDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { appointment: AppointmentDto }
  ) {}

  ngOnInit() {
    this.load();
    this.realtime.connect();
    const sub = this.realtime.chatMessage$.subscribe(msg => {
      if (msg.appointmentId === this.data.appointment.id) {
        this.messages.update(list => list.some(x => x.id === msg.id) ? list : [...list, msg]);
        this.dataSvc.markMessagesRead(this.data.appointment.id).subscribe();
      }
    });
    this.destroyRef.onDestroy(() => sub.unsubscribe());
  }

  load() {
    this.dataSvc.getAppointmentMessages(this.data.appointment.id).subscribe({
      next: list => {
        this.messages.set(list ?? []);
        this.loading.set(false);
        this.dataSvc.markMessagesRead(this.data.appointment.id).subscribe();
      },
      error: () => this.loading.set(false)
    });
  }

  send() {
    const content = this.draft.trim();
    if (!content || this.sending()) return;
    this.sending.set(true);
    this.dataSvc.sendMessage(this.data.appointment.id, content).subscribe({
      next: res => {
        if (res.success && res.data) {
          this.messages.update(list => [...list, res.data!]);
          this.draft = '';
        }
        this.sending.set(false);
      },
      error: () => this.sending.set(false)
    });
  }
}
