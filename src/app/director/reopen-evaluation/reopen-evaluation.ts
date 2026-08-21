import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-reopen-evaluation',
  imports: [CommonModule,FormsModule],
  templateUrl: './reopen-evaluation.html',
  styleUrl: './reopen-evaluation.css',
})
export class ReopenEvaluation {
  private baseUrl = 'http://localhost:8090/api/v1';

  cycleConfigurations: any[] = [];
  cycleOptions: number[] = [];
  employees: any[] = [];

  selectedYear: number | null = null;
  selectedCycle: number | null = null;
  selectedEmployeeId: number | null = null;
  showOpenModal = false;

  message = '';
  messageType: 'success' | 'error' | '' = '';

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.loadConfigurations();
    this.loadEmployees();
  }

  loadConfigurations() {
    this.http.get(`${this.baseUrl}/cycles/configurations`).subscribe({
      next: (res: any) => {
        this.cycleConfigurations = res.data ?? res;
      },
    });
  }

  onYearChange() {
    this.selectedCycle = null;
    this.cycleOptions = [];

    const config = this.cycleConfigurations.find(
      (c: any) => c.evaluationYear === this.selectedYear,
    );

    if (!config) {
      return;
    }

    for (let i = 1; i <= config.totalCycles; i++) {
      this.cycleOptions.push(i);
    }
  }

  loadEmployees() {
    this.http.get(`${this.baseUrl}/users/getAll`).subscribe({
      next: (res: any) => {
        const users = res.data ?? res;

        this.employees = users.filter((u: any) => u.role === 'EMPLOYEE');
      },
    });
  }

  reopenRequest() {
    if (!this.selectedYear || !this.selectedCycle || !this.selectedEmployeeId) {
      this.showMessage('Please select year, cycle and employee', 'error');
      return;
    }

    this.showOpenModal = true;
  }

  closeOpenModal() {
    this.showOpenModal = false;
  }

  confirmOpenGroup() {
    const payload = {
      employeeId: this.selectedEmployeeId,
      year: this.selectedYear,
      cycle: this.selectedCycle,
    };

    this.http
      .post(`${this.baseUrl}/evaluation/director/reopen-request`, payload)
      .subscribe({
        next: () => {
          this.showMessage('Evaluation reopened successfully', 'success');
          this.showOpenModal = false;
        },
        error: (err) => {
          this.showMessage(
            err.error?.message || 'Failed to reopen evaluation',
            'error',
          );
          this.showOpenModal = false;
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
