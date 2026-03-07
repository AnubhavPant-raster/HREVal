import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-assessment',
  standalone: true,
  imports: [FormsModule,CommonModule],
  templateUrl: './assessment.html',
  styleUrls: ['./assessment.css']
})
export class Assessment {

evaluationData = [
  {
    id:1,
    kra:'Software Development',
    kpi:'Design and deploy software solutions',
    weight:20,

    q1Self:'',
    q1Supervisor:14,
    q1Rating:'',
    q1Comment:'',

    q2Self:'',
    q2Supervisor:15,
    q2Rating:'',
    q2Comment:'',

    q3Self:'',
    q3Supervisor:17,
    q3Rating:'',
    q3Comment:'',

    q4Self:'',
    q4Supervisor:17,
    q4Rating:'',
    q4Comment:''
  }
];

}