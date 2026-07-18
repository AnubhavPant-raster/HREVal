import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class OrganizationService {
  private baseUrl = 'http://localhost:8090/api/v1/organization';

  constructor(private http: HttpClient) {}

  getDepartments() {
    return this.http.get(`${this.baseUrl}/departments`);
  }

  getUserGroups() {
    return this.http.get(`${this.baseUrl}/user-groups`);
  }
}
