import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private baseUrl = 'http://localhost:8090/api/v1/auth';

  constructor(private http: HttpClient) {}

  login(data: any) {
    return this.http.post(`${this.baseUrl}/login`, data);
  }

  sendMagicLink(userId: number) {
    return this.http.post(
      `${this.baseUrl}/send-magic-link?userId=${userId}`,
      {},
      { responseType: 'text' },
    );
  }

  sendBulkMagicLinks(payload: any) {
    return this.http.post(`${this.baseUrl}/send-magic-link/bulk`, payload, {
      responseType: 'text',
    });
  }
}
