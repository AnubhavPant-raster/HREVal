import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class DeltaConfigService {
  private baseUrl = 'http://localhost:8090/api/v1/admin/delta';

  constructor(private http: HttpClient) {}

  getConfigs(year: number) {
    return this.http.get(`${this.baseUrl}?year=${year}`);
  }

  saveConfig(payload: any) {
    return this.http.post(`${this.baseUrl}/configure`, payload);
  }

  deactivate(year: number, groupId?: number) {
    let params: any = { year };

    if (groupId !== null && groupId !== undefined) {
      params.groupId = groupId;
    }

    return this.http.post(`${this.baseUrl}/deactivate`, null, { params });
  }
}
