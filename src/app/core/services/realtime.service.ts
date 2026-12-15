import { Injectable, inject, signal } from '@angular/core';
import * as signalR from '@microsoft/signalr';
import { Subject } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ChatMessageDto, ClinicQueueSummaryDto, NotificationDto } from '../models';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class RealtimeService {
  private auth = inject(AuthService);
  private hub?: signalR.HubConnection;
  private started = false;

  connected = signal(false);

  readonly notification$ = new Subject<NotificationDto>();
  readonly chatMessage$ = new Subject<ChatMessageDto>();
  readonly queueUpdated$ = new Subject<{ clinicId: number; doctorId: number; summary: ClinicQueueSummaryDto }>();

  private getHubUrl(): string {
    // Strip trailing /api to build /hubs/notifications
    const base = environment.apiBaseUrl.replace(/\/api\/?$/i, '');
    return `${base}/hubs/notifications`;
  }

  connect(): void {
    if (this.started || !this.auth.isAuthenticated()) return;
    this.started = true;

    this.hub = new signalR.HubConnectionBuilder()
      .withUrl(this.getHubUrl(), {
        accessTokenFactory: () => this.auth.token() ?? ''
      })
      .withAutomaticReconnect([0, 2000, 5000, 10000, 30000])
      .configureLogging(signalR.LogLevel.Warning)
      .build();

    this.hub.on('ReceiveNotification', (n: NotificationDto) => this.notification$.next(n));
    this.hub.on('ReceiveChatMessage', (m: ChatMessageDto) => this.chatMessage$.next(m));
    this.hub.on('QueueUpdated', (payload: { clinicId: number; doctorId: number; summary: ClinicQueueSummaryDto }) => {
      this.queueUpdated$.next(payload);
    });

    this.hub.onreconnected(() => this.connected.set(true));
    this.hub.onclose(() => {
      this.connected.set(false);
      this.started = false;
    });

    this.hub.start()
      .then(() => this.connected.set(true))
      .catch(() => {
        this.connected.set(false);
        this.started = false;
      });
  }

  disconnect(): void {
    if (this.hub) {
      this.hub.stop().catch(() => {});
      this.hub = undefined;
    }
    this.connected.set(false);
    this.started = false;
  }

  joinClinicQueue(clinicId: number): void {
    if (this.hub && this.hub.state === signalR.HubConnectionState.Connected) {
      this.hub.invoke('JoinClinicQueue', clinicId).catch(() => {});
    }
  }

  leaveClinicQueue(clinicId: number): void {
    if (this.hub && this.hub.state === signalR.HubConnectionState.Connected) {
      this.hub.invoke('LeaveClinicQueue', clinicId).catch(() => {});
    }
  }
}
