import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';

@Component({
  selector: 'app-permission',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatIconModule,
    MatButtonModule,
    MatTooltipModule,
  ],
  templateUrl: './permissions.html',
  styleUrl: './permissions.css',
})
export class Permissions {
  permissions: any[] = [];
  showPermissionModal = false;

  newPermissionName = '';
  newPermissionDescription = '';
  message: string = '';
  messageType: 'success' | 'error' | '' = '';

  private baseUrl = 'http://localhost:8090/api/v1';

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.loadPermissions();
  }

  openPermissionModal() {
    this.showPermissionModal = true;
  }

  closePermissionModal() {
    this.showPermissionModal = false;
    this.resetForm();
  }

  resetForm() {
    this.newPermissionName = '';
    this.newPermissionDescription = '';
  }

  addPermission(form:NgForm) {
    if (form.invalid) {
      this.showMessage('Please fill all mandatory fields', 'error');

      Object.values(form.controls).forEach((control: any) => {
        control.control.markAsTouched();
      });

      return;
    }
    if (!this.newPermissionName.trim()) {
      this.showMessage('Permission name is required', 'error');
      return;
    }

    const payload = {
      code: this.newPermissionName.trim(),
      description: this.newPermissionDescription?.trim() || '',
    };

    this.http
      .post(`${this.baseUrl}/permission/addPermission`, payload)
      .subscribe({
        next: () => {
          this.showMessage('Permission added successfully', 'success');

          this.loadPermissions();
          this.closePermissionModal();
        },
        error: (err) => {
          console.error(err);
          this.showMessage('Failed to add permission', 'error');
        },
      });
  }

  loadPermissions() {
    this.http.get(`${this.baseUrl}/permission/getAllPermission`).subscribe({
      next: (res: any) => {
        this.permissions = res.data ?? res;
      },
      error: (err) => {
        console.error('Failed to load permissions', err);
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
