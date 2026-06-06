import { Injectable, signal, inject, effect } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment.dev';
import { AuthService } from '../auth/auth.service';

export interface Notification {
    id: string;
    type: 'email' | 'project' | 'security' | 'escalation' | string;
    title: string;
    message: string;
    timestamp: Date;
    isRead: boolean;
}

@Injectable({
    providedIn: 'root'
})
export class NotificationService {
    private http = inject(HttpClient);
    private authService = inject(AuthService);
    private apiUrl = `${environment.apiBaseUrl}/notifications`;

    private notificationsSignal = signal<Notification[]>([]);
    notifications = this.notificationsSignal.asReadonly();
    unreadCount = signal(0);
    private initialCountFetched = false;

    private eventSource: EventSource | null = null;

    constructor() {
        effect(() => {
            if (this.authService.isLoggedIn()) {
                this.initialCountFetched = false;
                this.fetchNotifications();
                this.fetchUnreadCount();
                this.connectStream();
            } else {
                if (this.eventSource) {
                    this.eventSource.close();
                    this.eventSource = null;
                }
                this.notificationsSignal.set([]);
                this.unreadCount.set(0);
                this.initialCountFetched = false;
            }
        });
    }

    private connectStream() {
        if (this.eventSource) {
            this.eventSource.close();
        }
        const token = localStorage.getItem('accessToken');
        if (!token) return;

        this.eventSource = new EventSource(`${this.apiUrl}/stream?token=${token}`);
        this.eventSource.onmessage = (event) => {
            const newNotif = this.mapNotification(JSON.parse(event.data));
            this.notificationsSignal.update(current => [newNotif, ...current]);
            this.fetchUnreadCount();
        };
        this.eventSource.onerror = (error) => {
            console.error('SSE Error:', error);
            this.eventSource?.close();
            setTimeout(() => this.connectStream(), 5000);
        };
    }

    fetchNotifications() {
        this.http.get<{ success: boolean, data: any[] }>(this.apiUrl).subscribe(res => {
            const mapped = res.data.map(n => this.mapNotification(n));
            this.notificationsSignal.set(mapped);
            this.updateCountFromLocal();
        });
    }

    fetchUnreadCount() {
        this.http.get<{ success: boolean, data: number }>(`${this.apiUrl}/unread-count`).subscribe(res => {
            const newCount = res.data;
            if (this.initialCountFetched && newCount > this.unreadCount()) {
                this.playNotificationSound();
            }
            this.unreadCount.set(newCount);
            this.initialCountFetched = true;
        });
    }

    private playNotificationSound() {
        try {
            const audio = new Audio('/assets/sound/notification.mp3');
            audio.play().catch(err => console.log('Audio play blocked by browser:', err));
        } catch (error) {
            console.error('Error playing notification sound:', error);
        }
    }

    markAsRead(id: string) {
        this.http.patch(`${this.apiUrl}/${id}/read`, {}).subscribe(() => {
            this.notificationsSignal.update(notifications =>
                notifications.map(n => n.id === id ? { ...n, isRead: true } : n)
            );
            this.fetchUnreadCount();
        });
    }

    markAllAsRead() {
        this.http.patch(`${this.apiUrl}/read-all`, {}).subscribe(() => {
            this.notificationsSignal.update(notifications =>
                notifications.map(n => ({ ...n, isRead: true }))
            );
            this.unreadCount.set(0);
        });
    }

    private updateCountFromLocal() {
        this.unreadCount.set(this.notificationsSignal().filter(n => !n.isRead).length);
    }

    private mapNotification(api: any): Notification {
        return {
            id: api.id,
            type: api.type,
            title: api.title,
            message: api.message,
            timestamp: new Date(api.created_at),
            isRead: api.is_read
        };
    }
}
