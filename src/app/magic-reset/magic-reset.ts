import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-magic-reset',
  standalone: true,
  imports: [CommonModule,FormsModule],
  templateUrl: './magic-reset.html',
  styleUrl: './magic-reset.css',
})
export class MagicReset {
  token = '';
  newPassword = '';
  confirmPassword = '';
  message: string = '';
  messageType: 'success' | 'error' | '' = '';

  private baseUrl = 'http://localhost:8090/api/v1';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private http: HttpClient,
  ) {}

  ngOnInit() {
    const tokenData = this.route.snapshot.queryParamMap.get('token');

    if (!tokenData) {
      this.router.navigate(['/']);
      return;
    }

    this.token = tokenData;

    localStorage.setItem('token', tokenData);

    window.history.replaceState({}, '', '/magic-reset');
  }

  resetPassword() {
    if (!this.newPassword.trim() || !this.confirmPassword.trim()) {
      this.showMessage('Please fill all fields','error');
      return;
    }

    if (this.newPassword !== this.confirmPassword) {
      this.showMessage('Passwords do not match','error');
      return;
    }

    const payload = {
      token: localStorage.getItem('token'),
      newPassword: this.newPassword,
      confirmPassword: this.confirmPassword,
    };

    this.http
      .put(`${this.baseUrl}/users/ResetUserPassowrd`, payload)
      .subscribe({
        next: (res: any) => {
          this.showMessage(res.message || 'Password reset successfully','success');

          localStorage.removeItem('token');

          this.router.navigate(['/']);
        },
        error: (err) => {
          console.error(err);
          this.showMessage(err.error?.message || 'Password reset failed','error');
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
