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
  employeeJoiningYears: { [key: number]: number } = {};

  currentYear = new Date().getFullYear();

  message = '';
  messageType: 'success' | 'error' | '' = '';

  isEdit = false;
  isLoading = false;
  isSaving = false;
  editingId: number | null = null;

  showDeleteModal = false;
  isDeleting = false;
  deleteEmployeeId: number | null = null;

  compensation = {
    employeeId: null as number | null,
    evaluationYear: this.currentYear as number | null,
    annualCtc: null as number | null,
  };

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.loadEmployees();
  }

  // Load all employees
  loadEmployees(): void {
    this.http.get(`${this.baseUrl}/users/getAll`).subscribe({
      next: (res: any) => {
        const users = res.data ?? res;

        this.employees = users.filter(
          (u: any) => u.role?.toUpperCase() === 'EMPLOYEE',
        );

        this.employees.forEach((emp: any) => {
          this.employeeMap[emp.id] = `${emp.firstName} ${emp.lastName}`.trim();

          const joiningDate =
            emp.joiningYear ?? emp.joiningDate ?? emp.dateOfJoining;

          const year = this.extractYear(joiningDate);

          // Default joining year to 2000 if null or missing
          this.employeeJoiningYears[emp.id] = year ?? 2000;
        });

        console.log('Employees:', this.employees);
        console.log('Joining years:', this.employeeJoiningYears);
      },

      error: (err) => {
        console.error('Failed to load employees:', err);
        this.showMessage('Failed to load employees', 'error');
      },
    });
  }

  // Extract year from joining date
  extractYear(value: any): number | null {
    if (value == null || value === '') {
      return null;
    }

    if (typeof value === 'number') {
      return value >= 1900 && value <= 2200 ? value : null;
    }

    if (typeof value === 'string') {
      const year = Number(value.substring(0, 4));

      if (year >= 1900 && year <= 2200) {
        return year;
      }
    }

    return null;
  }

  // Employee selection
  onEmployeeChange(employeeId: number | null): void {
    this.compensation.employeeId = employeeId;

    this.compensations = [];
    this.years = [];

    this.isEdit = false;
    this.editingId = null;

    this.compensation.annualCtc = null;

    if (!employeeId) {
      this.compensation.evaluationYear = null;
      return;
    }

    const joiningYear = this.employeeJoiningYears[employeeId] ?? 2000;

    // Generate evaluation years from joining year to current year
    for (let year = joiningYear; year <= this.currentYear; year++) {
      this.years.push(year);
    }

    this.compensation.evaluationYear = this.currentYear;

    this.loadEmployeeSalaryHistory(employeeId);
  }

  // Load all compensation records for selected employee
  loadEmployeeSalaryHistory(employeeId: number): void {
    this.isLoading = true;

    this.http
      .get(`${this.baseUrl}/employeeCompensation/getEmployeeCompensation`, {
        params: {
          employeeId: employeeId,
        },
      })
      .subscribe({
        next: (res: any) => {
          const data = res.data ?? [];

          this.compensations = data
            .map((row: any) => ({
              id: row.id,
              employeeId: row.employeeId,
              evaluationYear: Number(row.evaluationYear),
              annualCtc: row.annualCtc,
              annualBonus: row.annualBonus,
              retentionBonus: row.retentionBonus,
              currency: row.currency,
            }))
            .sort((a: any, b: any) => a.evaluationYear - b.evaluationYear);

          console.log('Compensation history:', this.compensations);

          this.isLoading = false;
        },

        error: (err) => {
          console.error('Failed to load compensation history:', err);

          this.compensations = [];
          this.isLoading = false;

          this.showMessage('Failed to load compensation history', 'error');
        },
      });
  }

  // Save or update compensation
  saveCompensation(): void {
    if (this.isSaving) {
      return;
    }

    if (!this.compensation.employeeId) {
      this.showMessage('Please select employee', 'error');
      return;
    }

    if (!this.compensation.evaluationYear) {
      this.showMessage('Please select evaluation year', 'error');
      return;
    }

    if (
      this.compensation.annualCtc == null ||
      this.compensation.annualCtc <= 0
    ) {
      this.showMessage('Please enter valid Annual CTC', 'error');
      return;
    }

    // Prevent duplicate evaluation years when creating
    if (!this.isEdit) {
      const alreadyExists = this.compensations.some(
        (row: any) =>
          Number(row.evaluationYear) ===
          Number(this.compensation.evaluationYear),
      );

      if (alreadyExists) {
        this.showMessage(
          'Compensation already exists for this evaluation year',
          'error',
        );
        return;
      }
    }

    const payload = {
      employeeId: this.compensation.employeeId,
      evaluationYear: this.compensation.evaluationYear,
      annualCtc: this.compensation.annualCtc,
    };

    this.isSaving = true;

    if (this.isEdit) {
      if (!this.editingId) {
        this.isSaving = false;
        this.showMessage('Invalid compensation ID', 'error');
        return;
      }

      this.http
        .put(
          `${this.baseUrl}/employeeCompensation/update?id=${this.editingId}`,
          payload,
        )
        .subscribe({
          next: () => {
            const employeeId = this.compensation.employeeId!;

            this.isSaving = false;

            this.showMessage(
              'Employee Compensation updated successfully',
              'success',
            );

            this.resetForm();
            this.loadEmployeeSalaryHistory(employeeId);
          },

          error: (err) => {
            this.isSaving = false;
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
            const employeeId = this.compensation.employeeId!;

            this.isSaving = false;

            this.showMessage(
              'Employee Compensation saved successfully',
              'success',
            );

            this.resetForm();
            this.loadEmployeeSalaryHistory(employeeId);
          },

          error: (err) => {
            this.isSaving = false;
            console.error(err);

            this.showMessage(
              err.error?.message || 'Failed to save compensation',
              'error',
            );
          },
        });
    }
  }

  // Edit an individual compensation record
  edit(row: any): void {
    console.log('Selected compensation row:', row);

    if (!row.id) {
      this.showMessage('Compensation ID is missing', 'error');
      return;
    }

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

  // Delete compensation
  // NOTE: Current backend API deletes ALL records for employeeId.
  // Open delete confirmation modal
  deleteCompensation(employeeId: number): void {
    this.deleteEmployeeId = employeeId;
    this.showDeleteModal = true;
  }

  // Close modal
  closeDeleteModal(): void {
    if (this.isDeleting) {
      return;
    }

    this.showDeleteModal = false;
    this.deleteEmployeeId = null;
  }

  // Confirm deletion
  confirmDelete(): void {
    if (!this.deleteEmployeeId || this.isDeleting) {
      return;
    }

    const employeeId = this.deleteEmployeeId;

    this.isDeleting = true;

    this.http
      .delete(`${this.baseUrl}/employeeCompensation/delete`, {
        params: {
          employeeId: employeeId,
        },
      })
      .subscribe({
        next: () => {
          this.isDeleting = false;
          this.showDeleteModal = false;
          this.deleteEmployeeId = null;

          this.showMessage(
            'Employee Compensation deleted successfully',
            'success',
          );

          if (this.compensation.employeeId === employeeId) {
            this.isEdit = false;
            this.editingId = null;
            this.compensation.annualCtc = null;

            this.loadEmployeeSalaryHistory(employeeId);
          }
        },

        error: (err) => {
          this.isDeleting = false;

          console.error(err);

          this.showMessage(
            err.error?.message || 'Failed to delete compensation',
            'error',
          );
        },
      });
  }

  // Reset form but retain selected employee
  resetForm(): void {
    this.isEdit = false;
    this.editingId = null;

    this.compensation = {
      employeeId: this.compensation.employeeId,
      evaluationYear: this.currentYear,
      annualCtc: null,
    };
  }

  // Show toast message
  showMessage(msg: string, type: 'success' | 'error'): void {
    this.message = msg;
    this.messageType = type;

    setTimeout(() => {
      this.message = '';
      this.messageType = '';
    }, 3000);
  }
}
