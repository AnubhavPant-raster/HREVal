import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class AssessmentCycleService {

  private baseUrl = 'http://localhost:8090/api/v1/cycles';

  constructor(private http: HttpClient) {}

  activateCycle(id: number) {
    return this.http.post(`${this.baseUrl}/activate?id=${id}`, {});
  }

  createCycles() {
    return this.http.get(`${this.baseUrl}/create`);
  }
}