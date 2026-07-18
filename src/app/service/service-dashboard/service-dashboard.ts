import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-service-dashboard',
  imports: [CommonModule, FormsModule],
  templateUrl: './service-dashboard.html',
  styleUrl: './service-dashboard.css',
})
export class ServiceDashboard {
  private baseUrl = 'http://localhost:8090/api/v1';
  message: string = '';
  messageType: 'success' | 'error' | '' = '';

  constructor(private http: HttpClient) {}

  employee: any = {
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    employeeId: '',
    departmentId: null,
    designationId: null,
    joinDate: null,
    password: '',
    role: '',
    loginType: null,
    supervisorId: null,
    userGroupId: null,
    preferences: {
      email: false,
      inApp: false,
      reminder: false,
    },
  };

  departments: any[] = [];
  designations: any[] = [];
  loginTypes: string[] = ['PASSWORD', 'EMAIL'];
  supervisors: any[] = [];
  userGroups: any[] = [];
  userRoles: any[] = [];

  ngOnInit() {
    this.loadDepartments();
    this.loadDesignations();
    this.loadSupervisors();
    this.loadUserGroups();
    this.loadUserRoles();
  }

  loadDepartments() {
    this.http.get(`${this.baseUrl}/organization/departments`).subscribe({
      next: (res: any) => {
        this.departments = res.data ?? res;
      },
      error: () => {
        console.error('Failed to load departments');
      },
    });
  }

  loadDesignations() {
    this.http.get(`${this.baseUrl}/organization/designations`).subscribe({
      next: (res: any) => {
        this.designations = res.data ?? res;
      },
      error: () => {
        console.error('Failed to load designations');
      },
    });
  }

  loadSupervisors() {
    this.http.get(`${this.baseUrl}/users/getAll`).subscribe({
      next: (res: any) => {
        const users = res.data ?? res;
        this.supervisors = users.filter((u: any) => u.role === 'SUPERVISOR');
      },
      error: () => {
        console.error('Failed to load supervisors');
      },
    });
  }

  loadUserGroups() {
    this.http.get(`${this.baseUrl}/organization/user-groups`).subscribe({
      next: (res: any) => {
        this.userGroups = res.data ?? res;
      },
      error: () => {
        console.error('Failed to load user groups');
      },
    });
  }

  loadUserRoles() {
    this.http.get(`${this.baseUrl}/organization/user-groups`).subscribe({
      next: (res: any) => {
        this.userRoles = res.data ?? res;
      },
      error: () => {
        console.error('Failed to load user roles');
      },
    });
  }

  addEmployee() {
    if (!this.employee.firstName || !this.employee.lastName) {
      this.showMessage('First Name and Last Name are required','error');
      return;
    }

    if (!this.employee.email) {
      this.showMessage('Email is required','error');
      return;
    }

    if (!this.employee.password) {
      this.showMessage('Password is required','error');
      return;
    }

    if (!this.employee.departmentId) {
      this.showMessage('Please select Department','error');
      return;
    }

    if (!this.employee.designationId) {
      this.showMessage('Please select Designation','error');
      return;
    }

    const payload = {
      firstName: this.employee.firstName,
      lastName: this.employee.lastName,
      email: this.employee.email,
      phone: this.employee.phone,
      employeeId: this.employee.employeeId,

      joiningDate: this.employee.joinDate
        ? `${this.employee.joinDate}T00:00:00`
        : null,

      departmentId: this.employee.departmentId,
      designationId: this.employee.designationId,
      role: this.employee.role,
      loginType: this.employee.loginType,
      supervisorId: this.employee.supervisorId,
      userGroupId: this.employee.userGroupId,
      password: this.employee.password,
    };

    this.http.post(`${this.baseUrl}/users/addEmployee`, payload).subscribe({
      next: (res: any) => {
        const createdEmployee = res.data ?? res;
        const userId = createdEmployee.id;

        if (!userId) {
          this.showMessage('Employee created but user ID not found','error');
          return;
        }

        this.http
          .put(
            `${this.baseUrl}/notifications/preferences/${userId}`,
            {},
            {
              params: {
                emailEnabled: this.employee.preferences.email.toString(),
                inAppEnabled: this.employee.preferences.inApp.toString(),
                reminderEnabled: this.employee.preferences.reminder.toString(),
              },
            },
          )
          .subscribe({
            next: () => {
              this.showMessage('Employee added successfully','success');
              this.reset();
            },
            error: (err) => {
              console.error(err);
              this.showMessage('Employee created but preferences save failed','error');
            },
          });
      },
      error: (err) => {
        console.error(err);
        this.showMessage(err.error?.message || 'Failed to add employee','error');
      },
    });
  }

  reset() {
    this.employee = {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      employeeId: '',
      departmentId: null,
      designationId: null,
      joinDate: null,
      password: '',
      role: '',
      loginType: null,
      supervisorId: null,
      userGroupId: null,
      preferences: {
        email: false,
        inApp: false,
        reminder: false,
      },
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
