import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';

@Component({
  selector: 'app-department',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './department.html',
  styleUrl: './department.css',
})
export class Department {
  departments: any[] = [];

  showDepartmentModal = false;
  newDepartment = '';
  newDepartmentDescription = '';

  showEditDepartmentModal = false;
  editDepartmentName = '';
  editDepartmentDescription = '';
  selectedDepartmentId: number | null = null;

  message: string = '';
  messageType: 'success' | 'error' | '' = '';

  private baseUrl = 'http://localhost:8090/api/v1';

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.loadDepartments();
  }

  loadDepartments() {
    this.http.get(`${this.baseUrl}/organization/departments`).subscribe({
      next: (res: any) => {
        this.departments = res.data ?? res;
      },
      error: (err) => {
        console.error('Failed to load departments', err);
      },
    });
  }

  openDepartmentModal() {
    this.showDepartmentModal = true;
  }

  closeDepartmentModal() {
    this.showDepartmentModal = false;
    this.resetAddForm();
  }

  resetAddForm() {
    this.newDepartment = '';
    this.newDepartmentDescription = '';
  }

  addDepartment(form: NgForm) {
    if (form.invalid) {
      Object.values(form.controls).forEach((control: any) => {
        control.control.markAsTouched();
      });

      this.showMessage('Please fill all mandatory fields', 'error');
      return;
    }

    const payload = {
      departmentName: this.newDepartment.trim(),
      description: this.newDepartmentDescription?.trim() || '',
    };

    this.http
      .post<any>(`${this.baseUrl}/organization/save-department`, payload)
      .subscribe({
        next: () => {
          this.showMessage('Department added successfully', 'success');

          this.loadDepartments();

          this.closeDepartmentModal();

          form.resetForm();

          this.resetAddForm();
        },
        error: (error) => {
          console.error('Error adding department:', error);

          this.showMessage('Failed to add department', 'error');
        },
      });
  }

  openEditDepartmentModal(dept: any) {
    this.selectedDepartmentId = dept.id;
    this.editDepartmentName = dept.departmentName || '';
    this.editDepartmentDescription =
      dept.departmentDescription || dept.description || '';

    this.showEditDepartmentModal = true;
  }

  closeEditDepartmentModal() {
    this.showEditDepartmentModal = false;
    this.resetEditForm();
  }

  resetEditForm() {
    this.selectedDepartmentId = null;
    this.editDepartmentName = '';
    this.editDepartmentDescription = '';
  }

  updateDepartment(form: NgForm) {
    if (form.invalid) {
      Object.values(form.controls).forEach((control: any) => {
        control.control.markAsTouched();
      });

      this.showMessage('Please fill all mandatory fields', 'error');
      return;
    }

    const payload = {
      departmentName: this.editDepartmentName.trim(),
      description: this.editDepartmentDescription?.trim() || '',
    };

    this.http
      .put<any>(
        `${this.baseUrl}/organization/update-department?id=${this.selectedDepartmentId}`,
        payload
      )
      .subscribe({
        next: () => {
          this.showMessage('Department updated successfully', 'success');

          this.loadDepartments();

          this.closeEditDepartmentModal();

          form.resetForm();
        },
        error: (error) => {
          console.error('Error updating department:', error);

          this.showMessage('Failed to update department', 'error');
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