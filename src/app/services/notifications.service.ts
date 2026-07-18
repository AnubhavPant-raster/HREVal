import { Injectable } from '@angular/core';
import { Client } from '@stomp/stompjs';
import { BehaviorSubject } from 'rxjs';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class NotificationService {
  private stompClient: Client | null = null;
  private baseUrl = 'http://localhost:8090/api/v1';

  private notificationsSubject = new BehaviorSubject<any[]>([]);
  notifications$ = this.notificationsSubject.asObservable();

  constructor(private http: HttpClient) {}

  connect(userId: number) {
    if (this.stompClient?.active) return;

    this.stompClient = new Client({
      brokerURL: 'ws://localhost:8090/ws-notifications/websocket',
      reconnectDelay: 5000,

      onConnect: () => {
        this.stompClient?.subscribe(
          `/topic/notifications/${userId}`,
          (message) => {
            const notification = JSON.parse(message.body);

            const current = this.notificationsSubject.value;

            this.notificationsSubject.next([notification, ...current]);
          },
        );
      },
    });

    this.stompClient.activate();
  }

  loadNotifications(page: number, size: number) {
    return this.http.get(
      `${this.baseUrl}/notifications?page=${page}&size=${size}`,
    );
  }

  markAllAsRead() {
    return this.http.put(`${this.baseUrl}/notifications/read-all`, {});
  }

  setNotifications(data: any[]) {
    this.notificationsSubject.next(data);
  }

  getUnreadCount() {
    return this.http.get(`${this.baseUrl}/notifications/unread/count`);
  }

  markAsRead(notificationId: number) {
    return this.http.put(
      `${this.baseUrl}/notifications/${notificationId}/read`,
      {},
    );
  }

  disconnect() {
    this.stompClient?.deactivate();
    this.stompClient = null;
  }
}
