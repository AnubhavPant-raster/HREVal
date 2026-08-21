import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { WorkflowService } from '../../services/workflow.service';

@Component({
  selector: 'app-assessment',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './assessment.html',
  styleUrls: ['./assessment.css'],
})
export class Assessment {
  private baseUrl = 'http://localhost:8090/api/v1';

  kras: any[] = [];
  employeeDetails: any = {};
  showSubmitModal = false;
  softTalents: string = '';
  employeeVision: string = '';
  message: string = '';
  messageType: 'success' | 'error' | '' = '';
  totalCycles = 0;
  isEscalationExpired = false;
  commentIssues: { [kpiId: number]: string[] } = {};

  goalIssues: string[] = [];

  showEscalationModal = false;

  escalationMessage = '';

  currentYear = Number(localStorage.getItem('year')) || 2026;
  currentCycle = Number(localStorage.getItem('cycle')) || 1;

  constructor(
    private http: HttpClient,
    public workflow: WorkflowService,
  ) {}

  ngOnInit() {
    this.currentYear = Number(localStorage.getItem('year')) || 2026;
    this.currentCycle = Number(localStorage.getItem('cycle')) || 1;

    console.log('ASSESSMENT YEAR:', this.currentYear);
    console.log('ASSESSMENT CYCLE:', this.currentCycle);

    this.getTotalCycles();

    this.loadEmployeeDetails();
    // this.loadEvaluationData();
    this.loadSoftTalents();
    this.loadVision();
    this.loadU();
    this.checkElapsedDays();
  }

  checkElapsedDays() {
    const employeeId = Number(localStorage.getItem('userId'));

    this.http
      .get(`${this.baseUrl}/cycleStatus/elapsed-days`, {
        params: {
          employeeId,
          evaluationYear: this.currentYear,
          evaluationCycle: this.currentCycle,
        },
      })
      .subscribe({
        next: (res: any) => {
          const data = res.data ?? res;

          this.isEscalationExpired = Number(data.remainingDays) > 0;

          if (this.isEscalationExpired) {
            this.showEscalationModal = true;
            this.escalationMessage =
              'Your escalation days have exceeded. Please contact HR.';
          }

          this.getTotalCycles();
          this.loadEmployeeDetails();
          this.loadSoftTalents();
          this.loadVision();
          this.loadU();
        },
        error: () => {
          this.getTotalCycles();
          this.loadEmployeeDetails();
          this.loadSoftTalents();
          this.loadVision();
          this.loadU();
        },
      });
  }

  loadEvaluationData() {
    this.http
      .get(
        `${this.baseUrl}/kra/list?year=${this.currentYear}&cycle=${this.currentCycle}`,
      )
      .subscribe({
        next: (res: any) => {
          const data = res.data ?? res;

          console.log('Evaluation Data:', data);

          this.kras = data;
        },
        error: (err) => {
          console.error('Evaluation fetch failed', err);
        },
      });
  }

  loadEmployeeDetails() {
    const userId = Number(localStorage.getItem('userId'));

    if (!userId) return;

    this.http.get(`${this.baseUrl}/users/getAll`).subscribe({
      next: (res: any) => {
        const users = res.data ?? [];

        const employee = users.find((u: any) => u.id === userId);

        if (!employee) return;

        this.employeeDetails = employee;

        console.log('Employee Details:', this.employeeDetails);
      },
      error: (err) => {
        console.error('Failed to load employee details', err);
      },
    });
  }

  loadU() {
    const employeeId = Number(localStorage.getItem('userId'));

    this.http
      .get(`${this.baseUrl}/assessment/view`, {
        params: {
          employeeId,
          year: this.currentYear,
          cycle: this.currentCycle,
        },
      })
      .subscribe({
        next: (res: any) => {
          const response = res.data ?? res;

          // Goal
          this.employeeVision = response.nextYearVision || '';

          // If assessment exists, use it
          if (response.assessments?.length) {
            this.kras = this.groupAssessmentData(response.assessments);
          } else {
            this.loadEvaluationData();
          }
        },
        error: () => {
          this.loadEvaluationData();
        },
      });
  }

  sendReopenRequest() {
    const payload = {
      employeeId: this.employeeDetails.id,
      year: this.currentYear,
      cycle: this.currentCycle,
    };

    this.http
      .post(`${this.baseUrl}/evaluation/reopen-request`, payload)
      .subscribe({
        next: (res: any) => {
          this.showEscalationModal = false;

          this.message = 'Reopen request sent successfully.';
          this.messageType = 'success';

          setTimeout(() => {
            this.message = '';
          }, 3000);
        },

        error: (err) => {
          this.showEscalationModal = false;

          this.message =
            err?.error?.message || 'Failed to send reopen request.';
          this.messageType = 'error';

          setTimeout(() => {
            this.message = '';
          }, 3000);
        },
      });
  }

  groupAssessmentData(data: any[]) {
    const map = new Map();

    const scoreField = this.getScoreField();
    const commentField = this.getCommentField();

    data.forEach((item) => {
      if (!map.has(item.kraId)) {
        map.set(item.kraId, {
          kraId: item.kraId,
          kraTitle: item.kraTitle,
          kpis: [],
        });
      }

      const kpi = {
        ...item,

        [scoreField]: item.selfScore,
        [commentField]: item.selfComment,
      };

      map.get(item.kraId).kpis.push(kpi);
    });

    return Array.from(map.values());
  }

  loadSoftTalents() {
    const employeeId = Number(localStorage.getItem('userId'));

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

  loadVision() {
    const employeeId = Number(localStorage.getItem('userId'));

    const evaluationYear = Number(localStorage.getItem('year')) || 2026;

    const evaluationCycle = Number(localStorage.getItem('cycle')) || 1;

    this.http
      .get(`${this.baseUrl}/kra/development-plan/vision`, {
        params: {
          employeeId,
          evaluationYear,
          evaluationCycle,
        },
      })
      .subscribe({
        next: (res: any) => {
          this.employeeVision = res.data || '';
        },
        error: (err) => {
          console.error(err);
        },
      });
  }

  canEditVision(): boolean {
    return this.workflow.hasAnyAction([
      'CREATE_KRA',
      'ADD_KPI',
      'SUBMIT_KRA',
      'WAIT_FOR_SUPERVISOR_APPROVAL',
      'WAIT_FOR_SELF_ASSESSMENT',
      'EDIT_KRA_KPI',
      'FILL_SELF_REVIEW',
      'SUBMIT_SELF_REVIEW',
    ]);
  }

  saveVision() {
    if (this.isEscalationExpired) {
      return;
    }
    if (!this.employeeVision?.trim()) {
      return;
    }
    if (this.goalIssues.length > 0) {
      this.showMessage(
        'Please fix the validation errors before saving.',
        'error',
      );
      return;
    }

    const payload = {
      evaluationYear: Number(localStorage.getItem('year')),
      evaluationCycle: Number(localStorage.getItem('cycle')),
      nextYearVision: this.employeeVision,
    };

    this.http
      .post(`${this.baseUrl}/kra/development-plan/vision`, payload)
      .subscribe({
        next: () => {
          this.showMessage('Goal entered successfully', 'success');
        },
      });
  }

  reloadWorkflow() {
    this.http
      .get(
        `${this.baseUrl}/workflow/getAllowedActions?year=${this.currentYear}&cycle=${this.currentCycle}`,
      )
      .subscribe((res: any) => {
        const workflow = res.data ?? res;

        localStorage.setItem(
          'allowedActions',
          JSON.stringify(workflow.allowedActions ?? []),
        );

        localStorage.setItem('role', workflow.role);

        window.location.reload();
      });
  }

  submitSelf(kpi: any, score: number, comment: string) {
    console.log('clicked');
    if (this.isEscalationExpired) {
      return;
    }

    if (score === null || score === undefined) {
      return;
    }

    const issues = this.commentIssues[kpi.kpiId || kpi.id];

    if (issues && issues.length > 0) {
      this.showMessage('Please fix the comment validation errors.', 'error');
      return;
    }

    if (!comment || comment.trim().length === 0) {
      this.showMessage(`Employee's comment is mandatory`, 'error');
    }

    const payload = {
      kpiId: kpi.kpiId,
      score,
      comment,
      year: this.currentYear,
      cycle: this.currentCycle,
    };

    this.http.post(`${this.baseUrl}/assessment/self-score`, payload).subscribe({
      next: () => {
        console.log('Saved');
      },
      error: (err) => {
        console.error(err);
        this.showMessage(err?.error?.message, 'error');
      },
    });
  }

  validateEmployeeComment(kpi: any) {
    const comment = kpi[this.getCommentField()];

    if (!comment?.trim()) {
      this.commentIssues[kpi.kpiId || kpi.id] = [];
      return;
    }

    this.http
      .post<any>(`http://localhost:8090/api/text-validation/validate`, {
        text: comment,
        type: 'COMMENT',
      })
      .subscribe((res) => {
        this.commentIssues[kpi.kpiId || kpi.id] = res.issues || [];
      });
  }

  validateGoal() {
    if (!this.employeeVision?.trim()) {
      this.goalIssues = [];
      return;
    }

    this.http
      .post<any>(`http://localhost:8090/api/text-validation/validate`, {
        text: this.employeeVision,
        type: 'NEXT_YEAR_VISION',
      })
      .subscribe((res) => {
        this.goalIssues = res.issues || [];
      });
  }

  getTotalWeightage(kra: any): number {
    return (kra.kpis || []).reduce(
      (sum: number, kpi: any) => sum + Number(kpi.weightage || 0),
      0,
    );
  }

  getTotalCycles() {
    this.http
      .get(`${this.baseUrl}/cycles/configurations/cycles`, {
        params: {
          evaluationYear: this.currentYear,
        },
      })
      .subscribe({
        next: (res: any) => {
          const cycles = res.data ?? res;

          if (Array.isArray(cycles)) {
            this.totalCycles = cycles.length;
          } else if (typeof cycles === 'number') {
            this.totalCycles = cycles;
          }

          console.log('Total Cycles:', this.totalCycles);
        },
        error: (err) => {
          console.error('Failed to load cycles', err);
          this.totalCycles = 0;
        },
      });
  }

  getScoreField(): string {
    return `q${this.currentCycle}Self`;
  }

  getCommentField(): string {
    return `q${this.currentCycle}EmployeeComment`;
  }

  hasIncompleteScores(): boolean {
    const scoreField = this.getScoreField();

    return this.kras.some((kra: any) =>
      (kra.kpis || []).some((kpi: any) => {
        const score = kpi[scoreField];

        return score === null || score === undefined || score === '';
      }),
    );
  }

  hasIncompleteComments(): boolean {
    const commentField = this.getCommentField();

    return this.kras.some((kra: any) =>
      (kra.kpis || []).some((kpi: any) => {
        const comment = kpi[commentField];

        return !comment || comment.trim().length === 0;
      }),
    );
  }

  submitSelfAssessment() {
    if (this.isEscalationExpired) {
      return;
    }
    if (this.goalIssues.length > 0) {
      this.showMessage('Please fix the Goal validation errors.', 'error');
      return;
    }

    const hasCommentErrors = Object.values(this.commentIssues).some(
      (issues: any) => issues.length > 0,
    );

    if (hasCommentErrors) {
      this.showMessage(
        'Please fix all employee comment validation errors.',
        'error',
      );
      return;
    }
    if (this.hasIncompleteScores()) {
      this.showMessage('Please fill all KPI scores before submitting', 'error');
      return;
    }

    if (this.hasIncompleteComments()) {
      this.showMessage('Please enter comments for all KPIs', 'error');
      return;
    }

    if (!this.employeeVision?.trim()) {
      this.showMessage('Please enter Employee Vision', 'error');
      return;
    }

    if (this.employeeVision.trim().length < 10) {
      this.showMessage(
        'Employee Vision cannot be less than 10 characters',
        'error',
      );
      return;
    }

    this.showSubmitModal = true;
  }
  closeSubmitModal() {
    this.showSubmitModal = false;
  }

  confirmSubmitAssessment() {
    if (this.isEscalationExpired) {
      return;
    }
    this.http
      .post(
        `${this.baseUrl}/evaluation/submit-self?year=${this.currentYear}&cycle=${this.currentCycle}`,
        {},
      )
      .subscribe({
        next: () => {
          this.showMessage('Self evaluation submitted successfully', 'success');

          this.closeSubmitModal();
          this.reloadWorkflow();
        },
        error: (err) => {
          this.showMessage(err.error?.message || 'Submission failed', 'error');

          this.closeSubmitModal();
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
}
