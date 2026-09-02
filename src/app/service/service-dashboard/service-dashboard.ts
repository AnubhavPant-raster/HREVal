import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { debounceTime, distinctUntilChanged, Subject } from 'rxjs';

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
    username: '',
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
    hrId: null,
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
  hrs: any[] = [];

  private validationSubject = new Subject<{
    text: string;
    type: string;
    field: string;
  }>();

  validationErrors: { [key: string]: string[] } = {};

  ngOnInit() {
    this.loadDepartments();
    this.loadDesignations();
    this.loadSupervisors();
    this.loadUserGroups();
    this.loadUserRoles();
    this.loadHr();

    this.validationSubject
      .pipe(
        debounceTime(500),
        distinctUntilChanged(
          (a, b) => a.text === b.text && a.field === b.field,
        ),
      )
      .subscribe((value) => {
        this.validateText(value.text, value.type, value.field);
      });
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
        this.supervisors = users.filter(
          (u: any) =>
            u.role === 'SUPERVISOR' || u.role === 'HR' || u.role === 'DIRECTOR',
        );
      },
      error: () => {
        console.error('Failed to load supervisors');
      },
    });
  }

  loadHr() {
    this.http
      .get(`${this.baseUrl}/users/by-role`, {
        params: {
          role: 'HR',
        },
      })
      .subscribe({
        next: (res: any) => {
          this.hrs = res.data ?? res;

          console.log('HR Users:', this.hrs);
        },
        error: (err) => {
          console.error('Failed to load HR users', err);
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
        console.log('user riles:',this.userRoles);
        
      },
      error: () => {
        console.error('Failed to load user roles');
      },
    });
  }

  capitalize(value: string): string {
    if (!value) return '';

    return value.charAt(0).toUpperCase() + value.slice(1);
  }

  addEmployee(form: NgForm) {
    if (form.invalid) {
      this.showMessage('Please fill all mandatory fields', 'error');

      Object.values(form.controls).forEach((control) => {
        control.markAsTouched();
      });

      return;
    }

    const payload = {
      firstName: this.employee.firstName,
      lastName: this.employee.lastName,
      username: this.employee.username,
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
      hrId: this.employee.hrId,
      userGroupId: this.employee.userGroupId,
      password: this.employee.password,
    };

    this.http.post(`${this.baseUrl}/users/addEmployee`, payload).subscribe({
      next: (res: any) => {
        const createdEmployee = res.data ?? res;
        const userId = createdEmployee.id;

        if (!userId) {
          this.showMessage('Employee created but user ID not found', 'error');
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
              this.showMessage('Employee added successfully', 'success');

              this.reset();

              form.resetForm(this.employee);
            },

            error: (err) => {
              console.error(err);

              this.showMessage(
                'Employee created but preferences save failed',
                'error',
              );
            },
          });
      },

      error: (err) => {
        console.error(err);

        this.showMessage(
          err.error?.message || 'Failed to add employee',
          'error',
        );
      },
    });
  }

  onTextChange(text: string, type: string, field: string) {
    if (!text?.trim()) {
      this.validationErrors[field] = [];
      return;
    }

    this.validationSubject.next({
      text,
      type,
      field,
    });
  }

  validateText(text: string, type: string, field: string) {
    this.http
      .post<any>('http://localhost:8090/api/text-validation/validate', {
        text,
        type,
      })
      .subscribe({
        next: (res) => {
          if (res.valid) {
            this.validationErrors[field] = [];
          } else {
            this.validationErrors[field] = res.issues || [];
          }
        },

        error: (err) => {
          console.error(err);
        },
      });
  }

  reset() {
    this.employee = {
      firstName: '',
      lastName: '',
      username: '',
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
      hrId: null,
      userGroupId: null,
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
