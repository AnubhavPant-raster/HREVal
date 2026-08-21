import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-designation',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './designation.html',
  styleUrl: './designation.css',
})
export class Designation {
  designations: any[] = [];

  showDesignationModal = false;
  newDesignationName = '';
  newDesignationDescription = '';

  showEditDesignationModal = false;
  editDesignationId: number | null = null;
  editDesignationName = '';
  editDesignationDescription = '';
  message: string = '';
  messageType: 'success' | 'error' | '' = '';

  private baseUrl = 'http://localhost:8090/api/v1';

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.loadDesignations();
  }

  loadDesignations() {
    this.http.get(`${this.baseUrl}/organization/designations`).subscribe({
      next: (res: any) => {
        this.designations = res.data ?? res;
      },
      error: (err) => {
        console.error('Failed to load designations', err);
      },
    });
  }

  openDesignationModal() {
    this.showDesignationModal = true;
  }

  closeDesignationModal() {
    this.showDesignationModal = false;
    this.resetAddForm();
  }

  resetAddForm() {
    this.newDesignationName = '';
    this.newDesignationDescription = '';
  }

  addDesignation(form :NgForm) {
    if (!this.newDesignationName.trim()) {
      this.showMessage('Designation name is required', 'error');
      return;
    }

    if (form.invalid) {
      Object.values(form.controls).forEach((control: any) =>
        control.control.markAsTouched(),
      );

      this.showMessage('Please fill all mandatory fields', 'error');
      return;
    }

    const payload = {
      roleName: this.newDesignationName.trim(),
      description: this.newDesignationDescription?.trim() || '',
    };

    this.http
      .post<any>(`${this.baseUrl}/organization/save-designation`, payload)
      .subscribe({
        next: () => {
          this.showMessage('Designation added successfully', 'success');

          this.loadDesignations();
          this.closeDesignationModal();
        },
        error: (error) => {
          console.error('Error adding designation:', error);
          this.showMessage('Failed to add designation', 'error');
        },
      });
  }

  updateDesignation() {
    if (!this.editDesignationName.trim()) {
      this.showMessage('Designation name is required', 'error');
      return;
    }

    const payload = {
      designationName: this.editDesignationName.trim(),
      description: this.editDesignationDescription?.trim() || '',
    };

    this.http
      .put<any>(
        `${this.baseUrl}/organization/update-designation?id=${this.editDesignationId}`,
        payload,
      )
      .subscribe({
        next: () => {
          this.showMessage('Designation updated successfully', 'success');

          this.loadDesignations();
          this.closeEditDesignationModal();
        },
        error: (error) => {
          console.error('Error updating designation:', error);
          this.showMessage('Failed to update designation', 'error');
        },
      });
  }

  openEditDesignationModal(designation: any) {
    this.editDesignationId = designation.id;
    this.editDesignationName = designation.roleName || designation.name || '';
    this.editDesignationDescription = designation.description || '';

    this.showEditDesignationModal = true;
  }

  closeEditDesignationModal() {
    this.showEditDesignationModal = false;
    this.resetEditForm();
  }

  resetEditForm() {
    this.editDesignationId = null;
    this.editDesignationName = '';
    this.editDesignationDescription = '';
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
