import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-employee-compensation',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './employee-compensation.html',
  styleUrl: './employee-compensation.css',
})
export class EmployeeCompensation {
  private baseUrl = 'http://localhost:8090/api/v1';

  employees: any[] = [];
  compensations: any[] = [];
  years: number[] = [];

  employeeMap: { [key: number]: string } = {};

  message = '';
  messageType: 'success' | 'error' | '' = '';

  isEdit = false;
  editingId: number | null = null;

  compensation = {
    employeeId: null as number | null,
    evaluationYear: new Date().getFullYear(),
    annualCtc: null as number | null,
  };

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    const currentYear = new Date().getFullYear();

    this.years = [
      currentYear - 2,
      currentYear - 1,
      currentYear,
      currentYear + 1,
      currentYear + 2,
    ];

    this.loadEmployees();
  }

  loadEmployees() {
    this.http.get(`${this.baseUrl}/users/getAll`).subscribe({
      next: (res: any) => {
        const users = res.data ?? res;

        this.employees = users.filter(
          (u: any) => u.role?.toUpperCase() === 'EMPLOYEE',
        );

        this.employees.forEach((emp: any) => {
          this.employeeMap[emp.id] = `${emp.firstName} ${emp.lastName}`.trim();
        });

        this.loadCompensations();
      },
      error: (err) => {
        console.error(err);
        this.showMessage('Failed to load employees', 'error');
      },
    });
  }

  loadCompensations() {
    this.http.get(`${this.baseUrl}/employeeCompensation/all`).subscribe({
      next: (res: any) => {
        this.compensations = res.data ?? res;
      },
      error: (err) => {
        console.error(err);
        this.compensations = [];
      },
    });
  }

  saveCompensation() {
    if (!this.compensation.employeeId) {
      this.showMessage('Please select employee', 'error');
      return;
    }

    if (!this.compensation.evaluationYear) {
      this.showMessage('Please enter evaluation year', 'error');
      return;
    }

    if (
      this.compensation.annualCtc == null ||
      this.compensation.annualCtc <= 0
    ) {
      this.showMessage('Please enter valid Annual CTC', 'error');
      return;
    }

    const payload = {
      employeeId: this.compensation.employeeId,
      evaluationYear: this.compensation.evaluationYear,
      annualCtc: this.compensation.annualCtc,
    };

    if (this.isEdit) {
      this.http
        .put(
          `${this.baseUrl}/employeeCompensation/update?id=${this.editingId}`,
          payload,
        )
        .subscribe({
          next: () => {
            this.showMessage(
              'Employee Compensation updated successfully',
              'success',
            );

            this.resetForm();
            this.loadCompensations();
          },
          error: (err) => {
            console.error(err);

            this.showMessage(
              err.error?.message || 'Failed to update compensation',
              'error',
            );
          },
        });
    } else {
      this.http
        .post(`${this.baseUrl}/employeeCompensation/save`, payload)
        .subscribe({
          next: () => {
            this.showMessage(
              'Employee Compensation saved successfully',
              'success',
            );

            this.resetForm();
            this.loadCompensations();
          },
          error: (err) => {
            console.error(err.error);
            console.log(err.error.message);

            this.showMessage(
              err.error?.message || 'Failed to save compensation',
              'error',
            );
          },
        });
    }
  }

  edit(row: any) {
    this.isEdit = true;
    this.editingId = row.id;

    this.compensation = {
      employeeId: row.employeeId,
      evaluationYear: row.evaluationYear,
      annualCtc: Number(row.annualCtc),
    };

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  }

  delete(employeeId: number) {
    if (!confirm('Delete employee compensation?')) {
      return;
    }

    this.http
      .delete(`${this.baseUrl}/employeeCompensation/delete`, {
        params: {
          employeeId,
        },
      })
      .subscribe({
        next: () => {
          this.showMessage(
            'Employee Compensation deleted successfully',
            'success',
          );

          this.loadCompensations();

          if (this.compensation.employeeId === employeeId && this.isEdit) {
            this.resetForm();
          }
        },
        error: (err) => {
          console.error(err);

          this.showMessage(
            err.error?.message || 'Failed to delete compensation',
            'error',
          );
        },
      });
  }

  resetForm() {
    this.isEdit = false;
    this.editingId = null;

    this.compensation = {
      employeeId: null,
      evaluationYear: this.years.includes(new Date().getFullYear())
        ? new Date().getFullYear()
        : this.years[0],
      annualCtc: null,
    };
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
