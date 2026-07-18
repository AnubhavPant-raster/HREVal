import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-magic-login',
  standalone: true,
  template: `
    <div style="text-align:center; margin-top:50px">
      <h3>Logging you in...</h3>
    </div>
  `,
})
export class MagicLoginComponent implements OnInit {
  private baseUrl = 'http://localhost:8090/api/v1';
  message: string = '';
  messageType: 'success' | 'error' | '' = '';

  constructor(
    private route: ActivatedRoute,
    private http: HttpClient,
    private router: Router,
  ) {}

  ngOnInit() {
    const tokenData = this.route.snapshot.queryParamMap.get('token');

    console.log('RAW TOKEN DATA:', tokenData);

    if (!tokenData) {
      this.showMessage('Invalid link','error');
      this.router.navigate(['/']);
      return;
    }

    const parts = tokenData.split(',');

    console.log('PARTS:', parts);

    const jwt = parts[0];
    const year = parts[1];
    const cycle = parts[2];

    console.log('YEAR:', year);
    console.log('CYCLE:', cycle);
    if (!jwt) {
      this.showMessage('Invalid token','error');
      this.router.navigate(['/']);
      return;
    }

    localStorage.setItem('token', jwt);

    if (year) {
      localStorage.setItem('year', year);
    }

    if (cycle) {
      localStorage.setItem('cycle', cycle);
    }

    const payload = JSON.parse(atob(jwt.split('.')[1]));
    const username = payload.sub;

    localStorage.setItem('username', username);

    this.http.get(`${this.baseUrl}/users/getAll`).subscribe({
      next: (userRes: any) => {
        const users = userRes.data ?? [];

        const currentUser = users.find((u: any) => u.username === username);

        if (!currentUser) {
          this.showMessage('User not found','error');
          this.router.navigate(['/']);
          return;
        }

        localStorage.setItem('userId', currentUser.id.toString());
        localStorage.setItem('role', currentUser.role);

        
        if (currentUser.role === 'EMPLOYEE') {
          this.router.navigate(['/dashboard/employee']);
        } else if (currentUser.role === 'SUPERVISOR') {
          this.router.navigate(['/dashboard/supervisor']);
        } else if (currentUser.role === 'HR') {
          this.router.navigate(['/dashboard/hr']);
        } else if (currentUser.role === 'DIRECTOR') {
          this.router.navigate(['/dashboard/director']);
        } else if (currentUser.role === 'SERVICE') {
          this.router.navigate(['/dashboard/service']);
        } else {
          this.router.navigate(['/dashboard']);
        }
      },

      error: (err) => {
        console.error('User fetch failed:', err);
        this.showMessage('User fetch failed','error');
        this.router.navigate(['/']);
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
