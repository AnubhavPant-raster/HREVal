import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class GradingService {

  private baseUrl = 'http://localhost:8090/api/v1/grading';

  constructor(private http: HttpClient) {}

  getAll() {
    return this.http.get(`${this.baseUrl}/list`);
  }

  create(payload: any) {
    return this.http.post(`${this.baseUrl}/create`, payload);
  }

  validate() {
    return this.http.get(`${this.baseUrl}/validate`);
  }
}