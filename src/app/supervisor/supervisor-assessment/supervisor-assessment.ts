import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { EvaluationService } from '../../services/evaluation.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-supervisor-assessment',
  imports: [FormsModule, CommonModule],
  templateUrl: './supervisor-assessment.html',
  styleUrl: './supervisor-assessment.css',
})
export class SupervisorAssessment {
  constructor(
    private evaluationService: EvaluationService,
    private router: Router,
  ) {}

  submittedToHr = false;

  evaluationData = [
    {
      id: 1,
      kra: 'Software Development',
      kpi: 'Design and deploy software solutions',
      weight: 20,

      q1Self: '',
      q1Supervisor: 14,
      q1Rating: '',
      q1Comment: '',

      q2Self: '',
      q2Supervisor: 15,
      q2Rating: '',
      q2Comment: '',

      q3Self: '',
      q3Supervisor: 17,
      q3Rating: '',
      q3Comment: '',

      q4Self: '',
      q4Supervisor: 17,
      q4Rating: '',
      q4Comment: '',
    },
  ];

  submitToHr() {
    this.evaluationService.submitToHr(this.evaluationData);

    alert('Submitted to HR');

    // this.router.navigate(['/dashboard/hr']);
  }
}
