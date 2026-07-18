import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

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
  message: string = '';
  messageType: 'success' | 'error' | '' = '';

  showEditDepartmentModal = false;
  editDepartmentName = '';
  editDepartmentDescription = '';
  selectedDepartmentId: number | null = null;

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

  addDepartment() {
    if (!this.newDepartment.trim()) {
      this.showMessage('Department name is required','error');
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
          this.showMessage('Department added successfully','success');

          this.loadDepartments();
          this.closeDepartmentModal();
        },
        error: (error) => {
          console.error('Error adding department:', error);
          this.showMessage('Failed to add department','error');
        },
      });
  }

  updateDepartment() {
    if (!this.editDepartmentName.trim()) {
      this.showMessage('Department name is required','error');
      return;
    }

    const payload = {
      departmentName: this.editDepartmentName.trim(),
      description: this.editDepartmentDescription?.trim() || '',
    };

    this.http
      .put<any>(
        `${this.baseUrl}/organization/update-department?id=${this.selectedDepartmentId}`,
        payload,
      )
      .subscribe({
        next: () => {
          this.showMessage('Department updated successfully','success');

          this.loadDepartments();
          this.closeEditDepartmentModal();
        },
        error: (error) => {
          console.error('Error updating department:', error);
          this.showMessage('Failed to update department','error');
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

  showMessage(msg: string, type: 'success' | 'error') {
    this.message = msg;
    this.messageType = type;

    setTimeout(() => {
      this.message = '';
      this.messageType = '';
    }, 3000);
  }
}
