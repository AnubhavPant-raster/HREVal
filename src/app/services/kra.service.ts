import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class KraService {
  private baseUrl = 'http://localhost:8090/api/v1';

  constructor(private http: HttpClient) {}

  createKra(title: string,customEntryReason:string): Observable<any> {
    const year = Number(localStorage.getItem('year'));
    const cycle = Number(localStorage.getItem('cycle'));

    const payload = {
      evaluationYear: year,
      evaluationCycle: cycle,
      kraTitle: title,
      customEntryReason:customEntryReason
    };

    return this.http.post(`${this.baseUrl}/kra/temp/create`, payload);
  }

  
  getTempKras(year: number, cycle: number) {
    return this.http.get(
      `${this.baseUrl}/kra/temp/list?year=${year}&cycle=${cycle}`,
    );
  }

  getFinalKras(year: number, cycle: number) {
    return this.http.get(
      `${this.baseUrl}/kra/list?year=${year}&cycle=${cycle}`,
    );
  }

  getKras(year: number, cycle: number, isEvaluation: boolean = false) {
    return isEvaluation
      ? this.getFinalKras(year, cycle)
      : this.getTempKras(year, cycle);
  }

  updateKra(payload: any) {
    return this.http.post(`${this.baseUrl}/kra/temp/update`, payload);
  }

  submitKra(payload: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/kra/temp/submit`, payload);
  }

  addKpi(payload: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/kpi/temp/create`, payload);
  }

  getKpiByKra(kraId: number): Observable<any> {
    return this.http.get(`${this.baseUrl}/kpi/temp/by-kra?kraId=${kraId}`);
  }

  getWorkflow(year: number, cycle: number) {
    return this.http.get(
      `${this.baseUrl}/workflow/getAllowedActions?year=${year}&cycle=${cycle}`,
    );
  }

  getKpiByEmp(kraId: number): Observable<any> {
    return this.http.get(`${this.baseUrl}/kpi/temp/my-kpis?kraId=${kraId}`);
  }
}
