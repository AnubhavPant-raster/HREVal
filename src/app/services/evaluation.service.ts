import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class EvaluationService {

  // submitToHr(data:any){

  //   localStorage.setItem(
  //     'hrEvaluation',
  //     JSON.stringify(data)
  //   );

  // }

  // getHrData(){

  //   const data = localStorage.getItem('hrEvaluation');

  //   return data ? JSON.parse(data) : [];

  // }

  private baseUrl = 'http://localhost:8090/api/v1/evaluation';

  constructor(private httpClient:HttpClient){}

  openGroup(payload:any): Observable<any>{
    return this.httpClient.post(`${this.baseUrl}/open-group`,payload);
  }
  



}