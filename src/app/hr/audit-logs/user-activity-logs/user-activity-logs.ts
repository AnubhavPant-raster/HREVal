import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-user-activity-logs',
  imports: [FormsModule, CommonModule],
  templateUrl: './user-activity-logs.html',
  styleUrl: './user-activity-logs.css',
})
export class UserActivityLogs {
  employees: { id: number; firstName: string; lastName: string }[] = [];
  selectedEmployeeId: number | null = null;
  message: string = '';
  messageType: 'success' | 'error' | '' = '';
  cycles: number[] = [];

  cycle: number | null = null;

  year: number = new Date().getFullYear();
  years: number[] = [];

  logs: any[] = [];

  private baseUrl = 'http://localhost:8090/api/v1';

  constructor(private http: HttpClient) {}

  ngOnInit() {
    const currentYear = new Date().getFullYear();

    this.years = [
      currentYear - 1,
      currentYear,
      currentYear + 1,
      currentYear + 2,
    ];
    this.loadEmployees();

    this.loadCycles();
  }

  loadEmployees() {
    this.http.get(`${this.baseUrl}/users/getAll`).subscribe((res: any) => {
      const users = res.data ?? [];

      this.employees = users
        .filter((u: any) => u.role === 'EMPLOYEE')
        .map((u: any) => ({
          id: u.id,
          firstName: u.firstName,
          lastName: u.lastName,
        }));
    });
  }

  loadCycles() {
    this.http
      .get(`${this.baseUrl}/cycles/configurations/cycles`, {
        params: {
          evaluationYear: this.year,
        },
      })
      .subscribe({
        next: (res: any) => {
          const data = res.data ?? res;

          console.log('Cycles response:', data);

          if (Array.isArray(data)) {
            this.cycles = data.map((c: any) =>
              typeof c === 'number' ? c : Number(c.cycle ?? c.cycleNumber),
            );
          } else if (typeof data === 'number') {
            this.cycles = Array.from({ length: data }, (_, index) => index + 1);
          } else {
            this.cycles = [];
          }

          this.cycle = this.cycles.length > 0 ? this.cycles[0] : null;

          this.logs = [];
        },
        error: (err) => {
          console.error('Failed to load cycles:', err);

          this.cycles = [];
          this.cycle = null;
          this.logs = [];
        },
      });
  }

  onYearChange() {
    this.cycle = null;
    this.cycles = [];
    this.logs = [];

    this.loadCycles();
  }

  loadLogs() {
    if (!this.selectedEmployeeId) {
      this.showMessage('Please select an employee', 'error');
      return;
    }

    if (this.cycle === null) {
      this.showMessage('Please select a cycle', 'error');
      return;
    }

    this.http
      .get(`${this.baseUrl}/evaluation/history`, {
        params: {
          employeeId: this.selectedEmployeeId,
          year: this.year,
          cycle: this.cycle,
        },
      })
      .subscribe({
        next: (res: any) => {
          this.logs = res.data ?? res;
        },
        error: (err) => {
          console.error(err);
          this.logs=[];

          this.showMessage(err.error?.message || 'Failed to load activity logs','error');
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
