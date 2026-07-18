import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';

@Component({
  selector: 'app-organisation-hierarchy',
  imports: [CommonModule],
  templateUrl: './organisation-hierarchy.html',
  styleUrl: './organisation-hierarchy.css',
})
export class OrganisationHierarchy {
  users: any[] = [];
  director: any = null;
  orphanUsers: any[] = [];
  treeData: any[] = [];
  directors: any[] = [];
  hrUsers: any[] = [];
  supervisors: any[] = [];
  employeesOnly: any[] = [];

  private baseUrl = 'http://localhost:8090/api/v1';

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.loadHierarchy();
  }

  loadHierarchy() {
    this.http
      .get(`${this.baseUrl}/users/with-supervisor`)
      .subscribe((res: any) => {
        const allUsers = (res.data ?? []).filter(
          (u: any) => u.role !== 'SERVICE',
        );

        this.users = allUsers;

        this.director = allUsers.find((u: any) => u.role === 'DIRECTOR');

        this.treeData = this.getHierarchyRoots();

        this.directors = allUsers.filter((u: any) => u.role === 'DIRECTOR');

        this.hrUsers = allUsers.filter((u: any) => u.role === 'HR');

        this.supervisors = allUsers.filter((u: any) => u.role === 'SUPERVISOR');

        this.employeesOnly = allUsers.filter((u: any) => u.role === 'EMPLOYEE');

        this.orphanUsers = allUsers.filter(
          (u: any) =>
            !u.supervisorId && u.role !== 'DIRECTOR' && u.role !== 'HR',
        );
      });
  }

  getChildren(parentId: number) {
    return this.users.filter((u: any) => u.supervisorId === parentId);
  }

  getHierarchyRoots() {
    if (!this.director) {
      return [];
    }

    const directorChildren = this.users
      .filter((u: any) => u.supervisorId === this.director.id)
      .map((user: any) => ({
        ...user,
        children: this.buildTree(user.id),
      }));

    return [
      {
        ...this.director,
        children: directorChildren,
      },
    ];
  }

  buildTree(parentId: number): any[] {
    return this.users
      .filter((u) => u.supervisorId === parentId)
      .map((user) => ({
        ...user,
        children: this.buildTree(user.id),
      }));
  }
}
