import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { FormsModule, NgForm } from '@angular/forms';

@Component({
  selector: 'app-user-group',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatIconModule,
    MatButtonModule,
    MatTooltipModule,
  ],
  templateUrl: './user-group.html',
  styleUrl: './user-group.css',
})
export class UserGroup {
  userGroups: any[] = [];
  showUserGroupModal = false;
  isEditMode = false;
  selectedUserGroupId: number | null = null;
  message: string = '';
  messageType: 'success' | 'error' | '' = '';

  private baseUrl = 'http://localhost:8090/api/v1';

  userGroupForm = {
    groupName: '',
    description: '',
  };

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.loadUserGroups();
  }

  loadUserGroups() {
    this.http.get(`${this.baseUrl}/organization/user-groups`).subscribe({
      next: (res: any) => {
        const groups = res.data ?? res;

        this.userGroups = groups.filter(
          (group: any) => group.groupName !== 'SERVICE',
        );
      },
      error: (err) => {
        console.error('Failed to load user groups', err);
      },
    });
  }

  openAddUserGroupModal() {
    this.isEditMode = false;
    this.selectedUserGroupId = null;

    this.userGroupForm = {
      groupName: '',
      description: '',
    };

    this.showUserGroupModal = true;
  }

  openEditUserGroupModal(group: any) {
    this.isEditMode = true;
    this.selectedUserGroupId = group.id;

    this.userGroupForm = {
      groupName: group.groupName || '',
      description: group.description || '',
    };

    this.showUserGroupModal = true;
  }

  closeUserGroupModal() {
    this.showUserGroupModal = false;
  }

  saveUserGroup(form: NgForm) {
    if (form.invalid) {
      this.showMessage('Please fill all mandatory fields', 'error');

      Object.values(form.controls).forEach((control: any) => {
        control.control.markAsTouched();
      });

      return;
    }

    if (!this.userGroupForm.groupName.trim()) {
      this.showMessage('Group name is required', 'error');
      return;
    }

    const payload = {
      groupName: this.userGroupForm.groupName.trim(),
      description: this.userGroupForm.description?.trim() || '',
    };

    let url = `${this.baseUrl}/organization/add-user-group`;

    if (this.isEditMode && this.selectedUserGroupId) {
      url += `?id=${this.selectedUserGroupId}`;
    }

    this.http.post<any>(url, payload).subscribe({
      next: () => {
        this.showMessage(
          this.isEditMode
            ? 'User group updated successfully'
            : 'User group added successfully',
          'success',
        );

        this.loadUserGroups();
        this.closeUserGroupModal();
      },
      error: (error) => {
        console.error(error);
        this.showMessage('Failed to save user group', 'error');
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
