import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class WorkflowService {
  constructor(private http: HttpClient) {}

  private baseUrl = 'http://localhost:8090/api/v1';

  getActions(): string[] {
    const actions = localStorage.getItem('allowedActions');
    return actions ? JSON.parse(actions) : [];
  }

  hasAction(action: string): boolean {
    return this.getActions().includes(action);
  }

  hasAnyAction(actions: string[]): boolean {
    const allowed = this.getActions();
    return actions.some((a) => allowed.includes(a));
  }

  getWorkflow(year: number, cycle: number) {
    return this.http.get(
      `${this.baseUrl}/workflow/getAllowedActions?year=${year}&cycle=${cycle}`,
    );
  }
}
