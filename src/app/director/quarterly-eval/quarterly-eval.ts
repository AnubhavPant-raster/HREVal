import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { A11yModule } from '@angular/cdk/a11y';

@Component({
  selector: 'app-quarterly-eval',
  imports: [CommonModule, FormsModule, A11yModule],
  templateUrl: './quarterly-eval.html',
  styleUrl: './quarterly-eval.css',
})
export class QuarterlyEval {
  employees: any[] = [];
  selectedEmployeeId: number | null = null;
  showFinalizeModal = false;
  supervisorRecommendation: string = '';
  finalHrComment: string = '';
  softTalents: string = '';
  employeeVision: string = '';
  message: string = '';
  messageType: 'success' | 'error' | '' = '';
  employeeSearch: string = '';
  employeeDetails = {
    firstName: '',
    lastName: '',
    designation: '',
    department: '',
    supervisorName: '',
  };
  showEmployeeDropdown = false;
  deltaFlagged = false;
  deltaValue: number | null = null;
  deltaComment = '';
  isEscalationExpired = false;

  showEscalationModal = false;

  escalationMessage = '';

  filteredEmployees: any[] = [];

  year: number = Number(localStorage.getItem('year')) || 2026;
  cycle: number = Number(localStorage.getItem('cycle')) || 1;

  groupedData: any[] = [];
  openKraIndex: number | null = null;
  currentCycle: number | null = null;

  hrComment: string = '';
  directorComment: string = '';
  directorCommentIssues: { [kpiId: number]: string[] } = {};
  directorFinalCommentIssues: string[] = [];

  isFinalized = false;

  private baseUrl = 'http://localhost:8090/api/v1';

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.loadEmployees();
  }

  loadEmployees() {
    this.http.get(`${this.baseUrl}/users/getAll`).subscribe((res: any) => {
      const users = res.data ?? res;
      const userId = localStorage.getItem('userId');

      this.employees = users
        .filter(
          (u: any) =>
            u.role === 'EMPLOYEE' ||
            u.role === 'SUPERVISOR' ||
            (u.role === 'HR' && u.id != userId),
        )
        .map((u: any) => ({
          id: u.id,
          firstName: u.firstName,
          lastName: u.lastName,
          designation: u.designation,
          department: u.department,
          supervisorName: u.supervisorName,
        }));

      this.filteredEmployees = [...this.employees];
    });
  }

  checkElapsedDays() {
    console.log('check elapsed days called');

    if (!this.selectedEmployeeId) {
      return;
    }

    const evaluationYear = Number(localStorage.getItem('year')) || 2026;
    const evaluationCycle = Number(localStorage.getItem('cycle')) || 1;

    this.http
      .get(`${this.baseUrl}/cycleStatus/elapsed-days`, {
        params: {
          employeeId: this.selectedEmployeeId,
          evaluationYear,
          evaluationCycle,
        },
      })
      .subscribe({
        next: (res: any) => {
          const data = res.data ?? res;

          console.log('remain', data.remainingDays);

          this.isEscalationExpired = Number(data.remainingDays) > 0;

          if (this.isEscalationExpired) {
            this.showEscalationModal = true;
            this.escalationMessage =
              'Escalation days have exceeded. This evaluation is now read-only.';
          }

          this.loadSoftTalents();
          this.loadData();
        },
        error: (err) => {
          console.error(err);

          this.loadSoftTalents();
          this.loadData();
        },
      });
  }

  filterEmployees() {
    const search = this.employeeSearch.toLowerCase().trim();

    this.filteredEmployees = this.employees.filter((emp) =>
      `${emp.firstName} ${emp.lastName}`.toLowerCase().includes(search),
    );
  }

  onEmployeeChange() {
    console.log('emp cjanrhr', this.selectedEmployeeId);

    if (!this.selectedEmployeeId) {
      this.groupedData = [];
      this.hrComment = '';
      this.employeeVision = '';
      this.directorComment = '';
      this.isFinalized = false;
      this.deltaFlagged = false;
      this.deltaValue = null;
      return;
    }

    this.checkElapsedDays();
  }

  loadData() {
    this.year = Number(localStorage.getItem('year')) || 2026;
    this.cycle = Number(localStorage.getItem('cycle')) || 1;

    this.currentCycle = this.cycle;

    this.http
      .get(`${this.baseUrl}/assessment/view`, {
        params: {
          employeeId: this.selectedEmployeeId!,
          year: this.year,
          cycle: this.cycle,
        },
      })
      .subscribe({
        next: (res: any) => {
          const response = res.data ?? res;

          console.log('deltaFlagged =', response.deltaFlagged);
          console.log('typeof =', typeof response.deltaFlagged);

          this.deltaFlagged = response.deltaFlagged;
          this.deltaValue = response.deltaValue;

          const assessments = response.assessments || [];

          this.groupedData = this.groupByKra(assessments);
          this.employeeVision = response.nextYearVision || '';

          if (assessments.length > 0) {
            this.supervisorRecommendation =
              assessments[0].supervisorRecommendation || '';

            this.finalHrComment = assessments[0].finalHrComment || '';

            this.directorComment = assessments[0].directorFeedback || '';

            this.isFinalized = assessments.some(
              (d: any) => d.stage === 'LOCKED',
            );
          } else {
            this.supervisorRecommendation = '';
            this.finalHrComment = '';
            this.employeeVision = '';
            this.directorComment = '';
            this.isFinalized = false;
          }
        },
        error: (err) => {
          console.error(err);
        },
      });
  }

  loadSoftTalents() {
    const employeeId: any = this.selectedEmployeeId;

    const evaluationYear = Number(localStorage.getItem('year')) || 2026;

    const evaluationCycle = Number(localStorage.getItem('cycle')) || 1;

    this.http
      .get(`${this.baseUrl}/kra/development-plan/soft-talents`, {
        params: {
          employeeId,
          evaluationYear,
          evaluationCycle,
        },
      })
      .subscribe({
        next: (res: any) => {
          // const data = res.data ?? res;

          this.softTalents = res.data || '';
        },
        error: () => {
          this.softTalents = '';
        },
      });
  }

  saveDirectorComment(row: any) {
    if (this.directorCommentIssues[row.kpiId]?.length) {
      this.showMessage('Please fix validation errors.', 'error');
      return;
    }
    if (this.isEscalationExpired) {
      return;
    }
    if (this.isFinalized) return;

    const payload = {
      assessmentId: row.id,
      directorComment: row.directorComment || '',
    };

    this.http
      .post(`${this.baseUrl}/assessment/director-comment`, payload)
      .subscribe({
        next: () => {
          console.log('Director comment saved');
        },
        error: (err) => {
          this.showMessage(
            err.error?.message || 'Failed to save Director comment',
            'error',
          );
        },
      });
  }

  groupByKra(data: any[]) {
    const map = new Map();

    data.forEach((item) => {
      const key = item.kraId;

      if (!map.has(key)) {
        map.set(key, {
          kraId: item.kraId,
          kraTitle: item.kraTitle,
          kpis: [],
        });
      }

      map.get(key).kpis.push(item);
    });

    return Array.from(map.values());
  }

  toggleKra(i: number) {
    this.openKraIndex = this.openKraIndex === i ? null : i;
  }

  finalize() {
    if (this.isEscalationExpired) {
      return;
    }
    const payload = {
      employeeId: this.selectedEmployeeId,
      year: Number(localStorage.getItem('year')) || 2026,
      cycle: Number(localStorage.getItem('cycle')) || 1,
      directorFeedback: this.directorComment || '',
    };

    this.http.post(`${this.baseUrl}/evaluation/finalize`, payload).subscribe({
      next: () => {
        this.showMessage('Finalized successfully', 'success');
        this.isFinalized = true;
      },
      error: (err) => {
        this.showMessage(err.error?.message || 'Failed', 'error');
      },
    });
  }

  openFinalizeModal() {
    if (this.directorFinalCommentIssues.length) {
      this.showMessage('Please fix validation errors.', 'error');
      return;
    }
    if (this.isEscalationExpired) {
      return;
    }
    if (!this.selectedEmployeeId) {
      this.showMessage('Please select employee', 'error');
      return;
    }

    if (!this.directorComment?.trim()) {
      this.showMessage('Please enter Director final comment', 'error');
      return;
    }

    this.showFinalizeModal = true;
  }

  closeFinalizeModal() {
    this.showFinalizeModal = false;
  }

  confirmFinalize() {
    if (this.directorFinalCommentIssues.length) {
      this.showMessage('Please fix validation errors.', 'error');
      return;
    }
    if (this.isEscalationExpired) {
      return;
    }
    this.showFinalizeModal = false;

    this.finalize();
  }

  selectEmployee(emp: any) {
    this.selectedEmployeeId = emp.id;

    this.employeeSearch = `${emp.firstName} ${emp.lastName}`;

    this.employeeDetails = emp;

    this.showEmployeeDropdown = false;

    this.onEmployeeChange();
  }

  validateDirectorComment(row: any) {
    const text = (row.directorComment || '').trim();

    if (!text) {
      this.directorCommentIssues[row.kpiId] = [];
      return;
    }

    this.http
      .post<any>('http://localhost:8090/api/text-validation/validate', {
        text,
        type: 'COMMENT',
      })
      .subscribe({
        next: (res) => {
          this.directorCommentIssues[row.kpiId] = res.valid ? [] : res.issues;
        },
        error: () => {
          this.directorCommentIssues[row.kpiId] = [];
        },
      });
  }

  validateDirectorFinalComment() {
    const text = (this.directorComment || '').trim();

    if (!text) {
      this.directorFinalCommentIssues = [];
      return;
    }

    this.http
      .post<any>('http://localhost:8090/api/text-validation/validate', {
        text,
        type: 'COMMENT',
      })
      .subscribe({
        next: (res) => {
          this.directorFinalCommentIssues = res.valid ? [] : res.issues;
        },
        error: () => {
          this.directorFinalCommentIssues = [];
        },
      });
  }

  showMessage(msg: string, type: 'success' | 'error') {
    this.message = msg;
    this.messageType = type;

    setTimeout(() => {
      this.message = '';
      this.messageType = '';
    }, 3000);
  }

  getTotalWeightage(kra: any): number {
    return kra.kpis.reduce(
      (sum: number, kpi: any) => sum + Number(kpi.weightage || 0),
      0,
    );
  }
}
