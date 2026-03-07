import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class EvaluationService {

  submitToHr(data: any[]) {

    localStorage.setItem(
      'hrEvaluation',
      JSON.stringify(data)
    );

  }

  getHrData() {

    const data = localStorage.getItem('hrEvaluation');

    return data ? JSON.parse(data) : [];

  }

}