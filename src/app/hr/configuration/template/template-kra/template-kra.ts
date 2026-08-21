import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';

@Component({
  selector: 'app-template-kra',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './template-kra.html',
  styleUrls: ['./template-kra.css'],
})
export class TemplateKra {
  private baseUrl = 'http://localhost:8090/api/v1';

  kraTitle = '';
  description = '';
  selectedDepartment = '';
  isActive = true;
  message: string = '';
  messageType: 'success' | 'error' | '' = '';

  searchTitle = '';
  showEditModal = false;

  editKra: any = {
    id: null,
    title: '',
    description: '',
    department: '',
    isActive: true,
  };

  templateKras: any[] = [];
  departments: any[] = [];

  loading = false;

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.loadDepartments();
    this.loadTemplateKras();
  }

  loadDepartments() {
    this.http.get(`${this.baseUrl}/organization/departments`).subscribe({
      next: (res: any) => {
        this.departments = res ?? [];
      },
      error: (err) => {
        console.error(err);
      },
    });
  }

  openEditModal(kra: any) {
    console.log('ghifgigj');

    this.editKra = {
      id: kra.id,
      title: kra.title,
      description: kra.description,
      department: kra.department,
      isActive: kra.isActive,
    };

    this.showEditModal = true;
  }

  closeEditModal() {
    this.showEditModal = false;
  }

  addKra(form: NgForm) {
    if (form.invalid) {
      Object.values(form.controls).forEach((control: any) =>
        control.control.markAsTouched(),
      );

      this.showMessage('Please fill all mandatory fields', 'error');
      return;
    }
    if (!this.kraTitle.trim()) {
      this.showMessage('Please enter KRA title', 'error');
      return;
    }

    if (!this.selectedDepartment) {
      this.showMessage('Please select department', 'error');
      return;
    }

    const payload = {
      title: this.kraTitle,
      description: this.description || null,
      department: this.selectedDepartment,
      isActive: this.isActive,
    };

    this.http.post(`${this.baseUrl}/templateKra/save`, payload).subscribe({
      next: (res: any) => {
        this.showMessage(
          res.message || 'Template KRA added successfully',
          'success',
        );

        this.kraTitle = '';
        this.description = '';
        this.selectedDepartment = '';
        this.isActive = true;

        this.loadTemplateKras();
      },
      error: (err) => {
        console.error(err);
        this.showMessage(
          err.error?.message || 'Failed to add template KRA',
          'error',
        );
      },
    });
  }

  updateTemplateKra(form: NgForm) {
    if (form.invalid) {
      Object.values(form.controls).forEach((control: any) =>
        control.control.markAsTouched(),
      );

      this.showMessage('Please fill all mandatory fields', 'error');
      return;
    }

    const payload = {
      title: this.editKra.title,
      description: this.editKra.description,
      department: this.editKra.department,
      isActive: this.editKra.isActive,
    };

    this.http
      .put(`${this.baseUrl}/templateKra/update?id=${this.editKra.id}`, payload)
      .subscribe({
        next: (res: any) => {
          this.showMessage(
            res.message || 'Template KRA updated successfully',
            'success',
          );
          this.closeEditModal();
          this.loadTemplateKras();
        },
        error: (err) => {
          console.error(err);
          this.showMessage(
            err.error?.message || 'Failed to update Template KRA',
            'error',
          );
        },
      });
  }

  loadTemplateKras() {
    this.loading = true;

    let url = `${this.baseUrl}/templateKra/all`;

    if (this.searchTitle.trim()) {
      url += `?title=${encodeURIComponent(this.searchTitle)}`;
    }

    this.http.get(url).subscribe({
      next: (res: any) => {
        this.templateKras = res.data ?? [];
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
      },
    });
  }

  toggleActive(kra: any) {
    const payload = {
      title: kra.title,
      description: kra.description,
      department: kra.department,
      isActive: !kra.isActive,
    };

    this.http
      .put(`${this.baseUrl}/templateKra/update?id=${kra.id}`, payload)
      .subscribe({
        next: () => {
          kra.isActive = !kra.isActive;
        },
        error: (err) => {
          this.showMessage(
            err.error?.message || 'Failed to update status',
            'error',
          );
        },
      });
  }

  clearSearch() {
    this.searchTitle = '';
    this.loadTemplateKras();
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
