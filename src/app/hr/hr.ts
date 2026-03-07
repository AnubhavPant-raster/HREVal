import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { EvaluationService } from '../services/evaluation.service';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

@Component({
  selector: 'app-hr',
  imports: [FormsModule, CommonModule],
  templateUrl: './hr.html',
  styleUrl: './hr.css',
})
export class Hr {
  evaluationData: any[] = [];

  constructor(private evaluationService: EvaluationService) {}

  ngOnInit() {
    this.evaluationData = this.evaluationService.getHrData();
  }

  // exportTable() {
  //   const element = document.querySelector('.evaluation-table');

  //   const worksheet = XLSX.utils.table_to_sheet(element);

  //   const workbook = XLSX.utils.book_new();

  //   XLSX.utils.book_append_sheet(workbook, worksheet, 'Evaluation');

  //   XLSX.writeFile(workbook, 'evaluation_sheet.xlsx');
  // }

  exportToExcel() {
    const data = [
      ['Employee Name', 'Anubhav Pant'],
      ['Designation', 'Trainee'],
      ['Department','IT'],
      ['Reviewer','Peeyush Andlay'],
      [
        'S.No',
        'KRA',
        'KPI',
        'Weight',
        'Q1 Self',
        'Q1 Supervisor',
        'Q1 Rating',
        'Q1 Comments',
        'Q2 Self',
        'Q2 Supervisor',
        'Q2 Rating',
        'Q2 Comments',
        'Q3 Self',
        'Q3 Supervisor',
        'Q3 Rating',
        'Q3 Comments',
        'Q4 Self',
        'Q4 Supervisor',
        'Q4 Rating',
        'Q4 Comments',
        'Delta',
        'HR Comments'
      ],
     
    ];

    this.evaluationData.forEach((row: any) => {
      data.push([
        row.id,
        row.kra,
        row.kpi,
        row.weight,
        row.q1Self,
        row.q1Supervisor,
        row.q1Rating,
        row.q1Comment,
        row.q2Self,
        row.q2Supervisor,
        row.q2Rating,
        row.q2Comment,
        row.q3Self,
        row.q3Supervisor,
        row.q3Rating,
        row.q3Comment,
        row.q4Self,
        row.q4Supervisor,
        row.q4Rating,
        row.q4Comment,
        row.delta,
        row.HrComments
      ]);
    });

    const ws = XLSX.utils.aoa_to_sheet(data);

    const wb = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(wb, ws, 'Evaluation');

    XLSX.writeFile(wb, 'evaluation.xlsx');
  }

  exportSheet() {
    const element = document.getElementById('evaluationSheet');

    const worksheet = XLSX.utils.table_to_sheet(element);

    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(workbook, worksheet, 'Evaluation');

    XLSX.writeFile(workbook, 'EvaluationSheet.xlsx');
  }
}
