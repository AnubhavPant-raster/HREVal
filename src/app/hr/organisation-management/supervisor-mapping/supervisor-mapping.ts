import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-supervisor-mapping',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './supervisor-mapping.html',
  styleUrl: './supervisor-mapping.css',
})
export class SupervisorMapping {
  constructor(private http: HttpClient) {}

  selectedSupervisorId: number | null = null;

  supervisors: any[] = [];
  employees: any[] = [];
  availableEmployees: any[] = [];
  mappedEmployees: any[] = [];
  message: string = '';
  messageType: 'success' | 'error' | '' = '';

  selectedEmployees: number[] = [];

  private baseUrl = 'http://localhost:8090/api/v1';

  ngOnInit() {
    this.loadUsers();
  }

  loadUsers() {
    this.http.get(`${this.baseUrl}/users/getAll`).subscribe({
      next: (res: any) => {
        const users = res.data ?? res;

        this.supervisors = users.filter((u: any) => u.role === 'SUPERVISOR');

        this.employees = users.filter((u: any) => u.role === 'EMPLOYEE');

        this.availableEmployees = this.employees.filter(
          (emp: any) => !emp.supervisorName,
        );
      },
      error: (err) => {
        console.error('Failed to load users', err);
      },
    });
  }

  loadMappedEmployees() {
    if (!this.selectedSupervisorId) {
      this.mappedEmployees = [];
      return;
    }

    this.http
      .get(
        `http://localhost:8090/api/v1/users/supervisor/employees?supervisorId=${this.selectedSupervisorId}`,
      )
      .subscribe({
        next: (res: any) => {
          this.mappedEmployees = res.data ?? [];

          console.log('Mapped Employees:', this.mappedEmployees);
        },

        error: (err) => {
          console.error(err);

          this.mappedEmployees = [];
        },
      });
  }

  toggleEmployee(empId: number) {
    if (this.selectedEmployees.includes(empId)) {
      this.selectedEmployees = this.selectedEmployees.filter(
        (id) => id !== empId,
      );
    } else {
      this.selectedEmployees.push(empId);
    }
  }

  isSelected(empId: number): boolean {
    return this.selectedEmployees.includes(empId);
  }

  mapSupervisor() {
    if (!this.selectedSupervisorId) {
      this.showMessage('Please select a supervisor','error');
      return;
    }

    if (this.selectedEmployees.length === 0) {
      this.showMessage('Please select at least one employee','error');
      return;
    }

    const payload = {
      supervisorId: this.selectedSupervisorId,
      employeeIds: this.selectedEmployees,
    };

    this.http.post(`${this.baseUrl}/users/map-supervisor`, payload).subscribe({
      next: (res: any) => {
        const msg = res.message || 'Mapping successful';
        // alert(msg);

        this.selectedEmployees = [];
        this.selectedSupervisorId = null;

        this.loadUsers();
      },
      error: (err) => {
        this.showMessage(err.error?.message || 'Mapping failed','error');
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
