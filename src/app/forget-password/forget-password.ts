import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-forget-password',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './forget-password.html',
  styleUrl: './forget-password.css',
})
export class ForgetPassword {
  email = '';
  loading = false;
  successMessage = '';
  errorMessage = '';
  message: string = '';
  messageType: 'success' | 'error' | '' = '';
  private baseUrl = 'http://localhost:8090/api/v1';

  constructor(private http: HttpClient) {}

  sendResetEmail() {
    if (!this.email.trim()) {
      this.showMessage('Please enter your email', 'error');
      return;
    }

    this.loading = true;

    this.http
      .post(
        `${this.baseUrl}/auth/send-reset-link?email=${encodeURIComponent(this.email)}`,
        {},
        { responseType: 'text' },
      )
      .subscribe({
        next: (res: any) => {
          this.loading = false;

          this.showMessage(
            res || 'Reset email sent successfully. Check your inbox.',
            'success',
          );

          this.email = '';
        },

        error: (err) => {
          this.loading = false;

          const errorMessage =
            typeof err.error === 'string'
              ? JSON.parse(err.error).message
              : err.error?.message;

          this.showMessage(
            errorMessage || 'Failed to send reset email',
            'error',
          );
        },
      });
  }

  showMessage(msg: string, type: 'success' | 'error') {
    this.message = msg;
    this.messageType = type;

    setTimeout(() => {
      this.message = '';
      this.messageType = '';
    }, 3000);
  }
}
