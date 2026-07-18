import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class KpiService {
  private baseUrl = 'http://localhost:8090/api/v1/kpi/temp';

  constructor(private http: HttpClient) {}

  createKpi(payload: {
    tempKraId: number;
    kpi: string;
    weightage: number;
    customEntryReason:string | null;
  }): Observable<any> {
    return this.http.post(`${this.baseUrl}/create`, payload);
  }

  getMyKpisByKra(kraId: number) {
    return this.http.get(`${this.baseUrl}/my-kpis?kraId=${kraId}`);
  }

  updateKpi(payload: any) {
    return this.http.post(`${this.baseUrl}/update`, payload);
  }

  reviewKpi(payload: {
    kpiId: number;
    approve: boolean;
    comment: string;
  }): Observable<any> {
    return this.http.post(`${this.baseUrl}/review`, payload);
  }
}
