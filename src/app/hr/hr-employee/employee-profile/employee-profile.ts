import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-employee-profile',
  imports: [FormsModule, CommonModule],
  templateUrl: './employee-profile.html',
  styleUrl: './employee-profile.css',
})
export class EmployeeProfile {
  selectedEmployeeId: number | null = null;

  employees: any[] = [];
  employee: any = {};
  showProfileModal = false;
  selectedEmployee: any = null;
  searchText = '';
  message: string = '';
  hrName: string = '';
  messageType: 'success' | 'error' | '' = '';

  isEditMode: boolean = false;
  imagePreview: string | ArrayBuffer | null = null;

  supervisors: any[] = [];
  hrs: any[] = [];
  departments: any[] = [];
  designations: any[] = [];
  roles: any[] = [];

  constructor(private http: HttpClient) {}

  private baseUrl = 'http://localhost:8090/api/v1';

  ngOnInit() {
    this.loadEmployees();

    this.loadSupervisors();
    this.loadHrs();
    this.loadDepartments();
    this.loadDesignations();
    this.loadRoles();
  }

  loadEmployees() {
    this.http.get(`${this.baseUrl}/users/getAll`).subscribe((res: any) => {
      const users = res.data ?? res;

      console.log(this.hrName);

      this.employees = users.filter(
        (u: any) => (u.role || '').toUpperCase() !== 'SERVICE',
      );
    });
  }

  get filteredEmployees() {
    if (!this.searchText.trim()) {
      return this.employees;
    }

    const search = this.searchText.toLowerCase();

    return this.employees.filter(
      (emp: any) =>
        `${emp.firstName} ${emp.lastName}`.toLowerCase().includes(search) ||
        (emp.employeeId || '').toString().toLowerCase().includes(search) ||
        (emp.designation || '').toLowerCase().includes(search) ||
        (emp.email || '').toLowerCase().includes(search),
    );
  }

  loadSupervisors() {
    this.http
      .get(`${this.baseUrl}/users/by-role`, {
        params: { role: 'SUPERVISOR' },
      })
      .subscribe((res: any) => {
        this.supervisors = res.data ?? res;
      });
  }
  loadHrs() {
    this.http
      .get(`${this.baseUrl}/users/by-role`, {
        params: { role: 'HR' },
      })
      .subscribe((res: any) => {
        this.hrs = res.data ?? res;
      });
  }

  loadDepartments() {
    this.http
      .get(`${this.baseUrl}/organization/departments`)
      .subscribe((res: any) => {
        this.departments = res.data ?? res;
      });
  }

  loadDesignations() {
    this.http
      .get(`${this.baseUrl}/organization/designations`)
      .subscribe((res: any) => {
        this.designations = res.data ?? res;
      });
  }

  loadRoles() {
    this.http
      .get(`${this.baseUrl}/organization/user-groups`)
      .subscribe((res: any) => {
        this.roles = res.data ?? res;
      });
  }

  private capitalizeName(value: string): string {
    if (!value) {
      return '';
    }

    return value
      .toLowerCase()
      .split(' ')
      .map((word) => (word ? word.charAt(0).toUpperCase() + word.slice(1) : ''))
      .join(' ');
  }

  capitalizeFirstName(value: string): void {
    this.employee.firstName = this.capitalizeName(value);
  }

  capitalizeLastName(value: string): void {
    this.employee.lastName = this.capitalizeName(value);
  }

  onEmployeeChange() {
    if (
      this.selectedEmployeeId === null ||
      this.selectedEmployeeId === undefined
    ) {
      this.employee = {};
      return;
    }

    this.http
      .get(`${this.baseUrl}/users/employees?id=${this.selectedEmployeeId}`)
      .subscribe({
        next: (res: any) => {
          const emp = res.data ?? res;

          this.employee = {
            id: emp.id,

            firstName: emp.firstName || '',
            lastName: emp.lastName || '',

            role: emp.role || '',

            supervisorName: emp.supervisorName || '',

            hrId: emp.hrId || null,

            employeeId: emp.employeeId || '',

            supervisorId: emp.supervisorId || null,

            departmentId: emp.departmentId || null,
            designationId: emp.designationId || null,

            email: emp.email || '',

            department: emp.department || '',

            designation: emp.designation || '',

            phone: emp.phone || '',

            joiningDate: emp.joiningDate ? emp.joiningDate.split('T')[0] : '',

            preferences: {
              emailEnabled: false,
              inAppEnabled: false,
              reminderEnabled: false,
            },
          };

          this.imagePreview = emp.profileImage || '';

          const hr = this.employees.find(
            (u: any) => u.id === this.employee.hrId,
          );

          this.hrName = hr ? `${hr.firstName} ${hr.lastName}` : '';

          this.http
            .get(
              `${this.baseUrl}/notifications/preferences/${this.selectedEmployeeId}`,
            )
            .subscribe({
              next: (prefRes: any) => {
                const pref = prefRes.data ?? prefRes;

                this.employee.preferences = {
                  emailEnabled: pref.emailEnabled ?? false,
                  inAppEnabled: pref.inAppEnabled ?? false,
                  reminderEnabled: pref.reminderEnabled ?? false,
                };

                this.showProfileModal = true;

                console.log('Employee:', this.employee);
                console.log('Preferences:', this.employee.preferences);
              },

              error: (err) => {
                console.error('Preference fetch failed', err);

                this.showProfileModal = true;
              },
            });
        },

        error: () => {
          this.showMessage('Failed to load employee', 'error');
        },
      });
  }

  toggleEdit() {
    this.isEditMode = !this.isEditMode;
  }

  openEmployeeModal(emp: any) {
    this.selectedEmployeeId = emp.id;

    this.onEmployeeChange();

    this.showProfileModal = true;

    this.isEditMode = false;
  }

  closeProfileModal() {
    this.showProfileModal = false;
    this.isEditMode = false;
  }

  save() {
    const payload = {
      firstName: this.employee.firstName,

      lastName: this.employee.lastName,

      email: this.employee.email,

      employeeId: this.employee.employeeId,

      phone: this.employee.phone,

      departmentId: this.employee.departmentId,

      designationId: this.employee.designationId,

      supervisorId: this.employee.supervisorId,

      hrId: this.employee.hrId,

      role: this.employee.role,

      joiningDate: this.employee.joiningDate
        ? `${this.employee.joiningDate}T00:00:00`
        : null,
    };

    this.http
      .post(`${this.baseUrl}/users/addEmployee?id=${this.employee.id}`, payload)
      .subscribe({
        next: (res: any) => {
          this.http
            .put(
              `${this.baseUrl}/notifications/preferences/${this.employee.id}`,
              {},
              {
                params: {
                  emailEnabled:
                    this.employee.preferences.emailEnabled.toString(),

                  inAppEnabled:
                    this.employee.preferences.inAppEnabled.toString(),

                  reminderEnabled:
                    this.employee.preferences.reminderEnabled.toString(),
                },
              },
            )
            .subscribe({
              next: () => {
                this.showMessage(
                  res.message || 'Employee updated successfully',
                  'success',
                );

                this.isEditMode = false;

                this.onEmployeeChange();
              },

              error: (err) => {
                console.error(err);
                this.showMessage(
                  'Employee updated but preferences failed',
                  'error',
                );
              },
            });
        },

        error: (err) => {
          console.error(err);
          this.showMessage(
            err.error?.message || 'Failed to update employee',
            'error',
          );
        },
      });
  }

  onImageChange(event: any) {
    const file = event.target.files[0];

    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
      this.imagePreview = reader.result;
    };

    reader.readAsDataURL(file);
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
