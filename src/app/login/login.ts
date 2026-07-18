import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrls: ['./login.css'],
})
export class Login {
  loginForm: any;
  private baseUrl = 'http://localhost:8090/api/v1';
  message: string = '';
  messageType: 'success' | 'error' | '' = '';

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private authService: AuthService,
    private http: HttpClient,
  ) {
    this.loginForm = this.fb.group({
      username: ['', Validators.required],
      password: ['', Validators.required],
    });
  }

  login() {
    if (this.loginForm.invalid) return;

    const payload = {
      username: this.loginForm.value.username,
      password: this.loginForm.value.password,
    };

    this.authService.login(payload).subscribe({
      next: (res: any) => {
        const data = res.data;

        localStorage.clear();

        localStorage.setItem('token', data.token);
        localStorage.setItem('role', data.role);
        localStorage.setItem('username', data.username);
        localStorage.setItem('userId', data.userId.toString());
        localStorage.setItem('permissions', JSON.stringify(data.permissions));

        this.http.get(`${this.baseUrl}/cycles/active-cycle`).subscribe({
          next: (cycleRes: any) => {
            const cycleData = cycleRes.data ?? cycleRes;

            localStorage.setItem('year', cycleData.cycleYear.toString());

            localStorage.setItem('cycle', cycleData.quarter.toString());

            this.navigateByRole(data.role);
          },

          error: () => {
            localStorage.setItem('year', '2026');
            localStorage.setItem('cycle', '1');

            this.navigateByRole(data.role);
          },
        });
      },

      error: (err) => {
        console.error(err);
        this.showMessage('Invalid credentials','error');
      },
    });
  }

  goToForgotPassword() {
    this.router.navigate(['/forgot-password']);
  }

  navigateByRole(role: string) {
    switch (role) {
      case 'EMPLOYEE':
        this.router.navigate(['/dashboard/employee']);
        break;

      case 'SUPERVISOR':
        this.router.navigate(['/dashboard/supervisor']);
        break;

      case 'HR':
        this.router.navigate(['/dashboard/hr']);
        break;

      case 'DIRECTOR':
        this.router.navigate(['/dashboard/director']);
        break;

      case 'SERVICE':
        this.router.navigate(['/dashboard/service']);
        break;

      default:
        this.router.navigate(['/']);
    }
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
