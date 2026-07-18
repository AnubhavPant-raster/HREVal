import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';

@Component({
  selector: 'app-mapping',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatIconModule,
    MatButtonModule,
    MatTooltipModule,
  ],
  templateUrl: './mapping.html',
  styleUrl: './mapping.css',
})
export class Mapping {
  userGroups: any[] = [];
  permissions: any[] = [];

  allUsers: any[] = [];
  users: any[] = [];
  message: string = '';
  messageType: 'success' | 'error' | '' = '';

  selectedGroupIndex: number | null = null;
  selectedGroupId: number | null = null;

  private baseUrl = 'http://localhost:8090/api/v1';

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.loadUserGroups();
    this.loadPermissions();
  }

  loadUserGroups() {
    this.http
      .get(`${this.baseUrl}/organization/user-groups`)
      .subscribe((res: any) => {
        this.userGroups = res.data ?? res;
      });
  }

  loadPermissions() {
    this.http
      .get(`${this.baseUrl}/permission/getAllPermission`)
      .subscribe((res: any) => {
        const data = res.data ?? res;

        this.permissions = data.map((p: any) => ({
          ...p,
          allowed: false,
        }));
      });
  }

  onPermissionToggle(permission: any) {
    console.log(permission.permissionName, permission.allowed);
  }

  loadUsers() {
    this.http.get(`${this.baseUrl}/users/getAll`).subscribe((res: any) => {
      const data = res.data ?? res;

      this.allUsers = data;
    });
  }

  selectGroup(group: any, index: number) {
    this.selectedGroupIndex = index;
    this.selectedGroupId = group.id;

    this.permissions.forEach((p) => (p.allowed = false));

    this.loadPermissionsByGroup(group.id);

    this.loadUsersByGroup(group);
  }

  filterUsers(group: any) {
    this.users = this.allUsers.filter((u: any) => u.role === group.groupName);
  }

  loadUsersByGroup(group: any) {
    if (this.allUsers.length === 0) {
      this.http.get(`${this.baseUrl}/users/getAll`).subscribe((res: any) => {
        const data = res.data ?? res;

        this.allUsers = data;

        this.filterUsers(group);
      });
    } else {
      this.filterUsers(group);
    }
  }

  loadPermissionsByGroup(groupId: number) {
    this.http
      .get(`${this.baseUrl}/groupPermission/getAllGroupPermission`)
      .subscribe((res: any) => {
        const allMappings = res.data ?? [];

        const groupMappings = allMappings.filter(
          (g: any) => g.groupId === groupId,
        );

        this.permissions.forEach((p) => {
          const match = groupMappings.find((g: any) => g.permissionId === p.id);

          p.allowed = !!match;
          p.initiallyAllowed = !!match;
          p.groupPermissionId = match?.id || null;
        });
      });
  }

  savePermissions() {
    const selectedIds = this.permissions
      .filter((p) => p.allowed)
      .map((p) => p.id);

    const payload = {
      groupId: this.selectedGroupId,
      permissionIds: selectedIds,
    };
  }

  saveGroupPermissions() {
    if (!this.selectedGroupId) {
      this.showMessage('Select a user group','error');
      return;
    }

    const toAdd = this.permissions.filter(
      (p) => !p.initiallyAllowed && p.allowed,
    );

    if (toAdd.length === 0) {
      this.showMessage('No new permissions to add','error');
      return;
    }

    toAdd.forEach((p) => {
      const payload = {
        groupId: this.selectedGroupId,
        permissionId: p.id,
      };

      this.http
        .post(`${this.baseUrl}/groupPermission/addGroupPermission`, payload)
        .subscribe({
          next: () => {
            console.log('Added:', p.id);
          },
          error: (err) => {
            console.error('Add error:', err);
          },
        });
    });

    this.showMessage('Permissions added successfully','success');
  }

  deleteGroupPermissions() {
    if (!this.selectedGroupId) {
      this.showMessage('Select a user group','error');
      return;
    }

    const toDelete = this.permissions.filter(
      (p) => p.initiallyAllowed && !p.allowed,
    );

    if (toDelete.length === 0) {
      this.showMessage('No permissions to delete','error');
      return;
    }

    toDelete.forEach((p) => {
      this.http
        .delete(
          `${this.baseUrl}/groupPermission/deleteGroupPermission?id=${p.groupPermissionId}`,
        )
        .subscribe({
          next: () => {
            console.log('Deleted:', p.id);
          },
          error: (err) => {
            console.error('Delete failed:', err);
          },
        });
    });

    this.showMessage('Permissions removed successfully','success');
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
