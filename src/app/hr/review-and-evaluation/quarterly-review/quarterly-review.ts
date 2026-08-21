import { Component } from '@angular/core';
import { EvaluationService } from '../../../services/evaluation.service';
import * as XLSX from 'xlsx';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-quarterly-review',
  imports: [CommonModule, FormsModule],
  templateUrl: './quarterly-review.html',
  styleUrl: './quarterly-review.css',
})
export class QuarterlyReview {
  selectedEmployeeId: number | null = null;
  employees: any[] = [];
  employeesLoaded = false;
  showActionModal = false;
  selectedAction: 'DIRECTOR' | 'SUPERVISOR' | 'EMPLOYEE' | null = null;
  employeeSearch: string = '';
  deltaFlagged = false;
  deltaValue: number | null = null;
  deltaComment = '';

  filteredEmployees: any[] = [];
  employeeDetails = {
    firstName: '',
    lastName: '',
    designation: '',
    department: '',
    supervisorName: '',
  };

  showEmployeeDropdown = false;
  modalTitle = '';
  modalMessage = '';
  supervisorRecommendation: string = '';
  softTalents: string = '';
  employeeVision: string = '';
  message: string = '';
  forwardedMessage = '';
  isEscalationExpired = false;
  hrCommentIssues: { [kpiId: number]: string[] } = {};
  hrFinalCommentIssues: string[] = [];

  showEscalationModal = false;

  escalationMessage = '';
  messageType: 'success' | 'error' | '' = '';

  groupedData: any[] = [];
  openKraIndex: number | null = null;
  sendBackReason: string = '';

  currentCycle: number | null = null;
  hrFinalComment: string = '';
  isForwarded: boolean = false;
  showDeltaModal = false;
  sendBackReasonIssues: string[] = [];

  private baseUrl = 'http://localhost:8090/api/v1';

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.loadEmployees();
  }

  loadHrData() {
    console.log('loadhr called');

    const year = Number(localStorage.getItem('year')) || 2026;
    const cycle = Number(localStorage.getItem('cycle')) || 1;

    this.currentCycle = cycle;

    this.http
      .get(`${this.baseUrl}/assessment/view`, {
        params: {
          employeeId: this.selectedEmployeeId!,
          year,
          cycle,
        },
      })
      .subscribe({
        next: (res: any) => {
          const response = res.data ?? res;

          const assessments = response.assessments || [];
          this.deltaFlagged = response.deltaFlagged;
          this.deltaValue = response.deltaValue;

          this.employeeVision = response.nextYearVision || '';

          this.groupedData = this.groupByKra(assessments);

          if (assessments.length > 0) {
            this.hrFinalComment = assessments[0].finalHrComment || '';

            this.supervisorRecommendation =
              assessments[0].supervisorRecommendation || '';

            const stage = assessments[0].stage;

            this.isForwarded = stage === 'LOCKED';

            if (stage === 'DIRECTOR_REVIEW' || stage === 'LOCKED') {
              this.forwardedMessage = 'Forwarded To Director';
            } else if (stage === 'SUPERVISOR_REVIEW') {
              this.forwardedMessage = 'Sent Back To Supervisor';
            } else if (stage === 'SELF_REVIEW') {
              this.forwardedMessage = 'Sent Back To Employee';
            } else {
              this.forwardedMessage = '';
            }
          } else {
            this.hrFinalComment = '';
            this.supervisorRecommendation = '';
            this.employeeVision = '';
            this.isForwarded = false;
          }
        },
      });
  }

  checkElapsedDays() {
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

          this.isEscalationExpired = Number(data.remainingDays) > 0;

          if (this.isEscalationExpired) {
            this.showEscalationModal = true;
            this.escalationMessage =
              'Escalation days have exceeded. This evaluation is now read-only.';
          }

          this.loadSoftTalents();
          this.loadHrData();
        },
        error: (err) => {
          console.error(err);

          this.loadSoftTalents();
          this.loadHrData();
        },
      });
  }

  saveDeltaOverride() {
    if (this.isEscalationExpired) {
      return;
    }
    if (!this.selectedEmployeeId || this.deltaValue == null) {
      return;
    }

    if (!this.deltaComment.trim()) {
      this.showMessage('Please enter a comment', 'error');
      return;
    }

    const year = Number(localStorage.getItem('year')) || 2026;
    const cycle = Number(localStorage.getItem('cycle')) || 1;

    this.http
      .post(`${this.baseUrl}/evaluation/override-delta`, null, {
        params: {
          employeeId: this.selectedEmployeeId,
          year,
          cycle,
          newDelta: 0.0,
          comment: this.deltaComment,
        },
      })
      .subscribe({
        next: () => {
          this.deltaFlagged = false;

          this.showDeltaModal = false;

          this.showMessage('Delta overridden successfully', 'success');
        },
        error: (err) => {
          this.showMessage(
            err.error?.message || 'Failed to override delta',
            'error',
          );
        },
      });
  }

  isHrReview(): boolean {
    const permissions = JSON.parse(localStorage.getItem('permissions') || '[]');

    return permissions.includes('HR_REVIEW');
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

  toggleKra(index: number) {
    this.openKraIndex = this.openKraIndex === index ? null : index;
  }

  saveHrComment(row: any) {
    if (this.hrCommentIssues[row.kpiId]?.length) {
      this.showMessage('Please fix validation errors.', 'error');
      return;
    }
    if (this.isEscalationExpired) {
      return;
    }
    if (this.isForwarded) return;

    const payload = {
      assessmentId: row.id,
      hrComment: row.hrComment || '',
    };

    this.http.post(`${this.baseUrl}/assessment/hr-comment`, payload).subscribe({
      next: () => {
        console.log('HR comment saved');
      },
      error: (err) => {
        this.showMessage(
          `Cannot Comment:${err.error?.message}` || 'Failed to save HR comment',
          'error',
        );
      },
    });
  }

  validateSendBackReason() {
    const text = (this.sendBackReason || '').trim();

    if (!text) {
      this.sendBackReasonIssues = [];
      return;
    }

    this.http
      .post<any>('http://localhost:8090/api/text-validation/validate', {
        text,
        type: 'COMMENT',
      })
      .subscribe({
        next: (res) => {
          this.sendBackReasonIssues = res.valid ? [] : res.issues;
        },
        error: () => {
          this.sendBackReasonIssues = [];
        },
      });
  }

  openActionModal(action: 'DIRECTOR' | 'SUPERVISOR' | 'EMPLOYEE') {
    if (this.hrFinalCommentIssues.length) {
      this.showMessage('Please fix validation errors.', 'error');
      return;
    }
    if (this.isEscalationExpired) {
      return;
    }
    if (!this.hrFinalComment?.trim()) {
      this.showMessage('Please enter HR final comment', 'error');
      return;
    }

    this.selectedAction = action;
    this.sendBackReason = '';

    switch (action) {
      case 'DIRECTOR':
        this.modalTitle = 'Forward to Director';
        this.modalMessage =
          'Are you sure you want to forward this review to Director?';
        break;

      case 'SUPERVISOR':
        this.modalTitle = 'Send Back to Supervisor';
        this.modalMessage =
          'Please provide the reason for sending this review back.';
        break;

      case 'EMPLOYEE':
        this.modalTitle = 'Send Back to Employee';
        this.modalMessage =
          'Please provide the reason for sending this review back.';
        break;
    }

    this.showActionModal = true;
    this.sendBackReason = '';
    this.sendBackReasonIssues = [];
  }

  closeActionModal() {
    this.showActionModal = false;
    this.selectedAction = null;
  }

  confirmAction() {
    if (this.hrFinalCommentIssues.length) {
      this.showMessage('Please fix validation errors.', 'error');
      return;
    }
    if (
    this.selectedAction !== 'DIRECTOR' &&
    this.sendBackReasonIssues.length
  ) {
    this.showMessage('Please fix validation errors.', 'error');
    return;
  }
    if (this.selectedAction !== 'DIRECTOR' && !this.sendBackReason.trim()) {
      this.showMessage('Please enter a reason.', 'error');
      return;
    }

    switch (this.selectedAction) {
      case 'DIRECTOR':
        this.forwardToDirector();
        break;

      case 'SUPERVISOR':
        this.sendBackToSupervisor();
        break;

      case 'EMPLOYEE':
        this.sendBackToEmployee();
        break;
    }

    this.closeActionModal();
  }

  loadEmployees() {
    if (this.employeesLoaded) return;
    const userId = localStorage.getItem('userId');

    this.http.get(`${this.baseUrl}/users/getAll`).subscribe((res: any) => {
      const users = res.data ?? res;

      console.log(users);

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

      this.employeesLoaded = true;
    });
  }

  filterEmployees() {
    const search = this.employeeSearch.toLowerCase().trim();

    this.filteredEmployees = this.employees.filter((emp) =>
      `${emp.firstName} ${emp.lastName}`.toLowerCase().includes(search),
    );
  }

  selectEmployee(emp: any) {
    console.log(emp);

    this.selectedEmployeeId = emp.id;

    this.employeeSearch = `${emp.firstName} ${emp.lastName}`;

    this.employeeDetails = emp;

    this.showEmployeeDropdown = false;

    this.onEmployeeChange();
  }

  forwardToDirector() {
    if (this.isEscalationExpired) {
      return;
    }
    if (this.isForwarded) return;

    if (!this.hrFinalComment?.trim()) {
      this.showMessage('Please enter HR comment', 'error');
      return;
    }

    const payload = {
      employeeId: this.selectedEmployeeId,
      year: Number(localStorage.getItem('year')) || 2026,
      cycle: Number(localStorage.getItem('cycle')) || 1,
      hrComment: this.hrFinalComment || '',
    };

    this.http
      .post(`${this.baseUrl}/evaluation/forward-to-director`, payload)
      .subscribe({
        next: () => {
          this.showMessage('Forwarded to Director successfully', 'success');
          this.isForwarded = true;
          this.forwardedMessage = 'Forwarded To Director';
        },
        error: (err) => {
          this.showMessage(err.error?.message || 'Forward failed', 'error');
        },
      });
  }

  sendBackToSupervisor() {
    if (this.isEscalationExpired) {
      return;
    }
    if (!this.selectedEmployeeId || !this.hrFinalComment?.trim()) {
      return;
    }

    const payload = {
      employeeId: this.selectedEmployeeId,
      year: Number(localStorage.getItem('year')),
      cycle: Number(localStorage.getItem('cycle')),
      comment: this.sendBackReason,
    };

    this.http
      .post(`${this.baseUrl}/evaluation/send-back-to-supervisor`, payload)
      .subscribe({
        next: () => {
          this.showMessage('Assessment sent back to Supervisor', 'success');
          this.isForwarded = true;
          this.forwardedMessage = 'Send Back To Supervisor';
        },
        error: (err) => {
          console.error(err);
          this.showMessage(
            err.error?.message || 'Failed to send back to supervisor',
            'error',
          );
        },
      });
  }

  sendBackToEmployee() {
    if (this.isEscalationExpired) {
      return;
    }
    if (!this.selectedEmployeeId || !this.hrFinalComment?.trim()) {
      return;
    }

    const payload = {
      employeeId: this.selectedEmployeeId,
      year: Number(localStorage.getItem('year')),
      cycle: Number(localStorage.getItem('cycle')),
      comment: this.sendBackReason,
    };

    this.http
      .post(`${this.baseUrl}/evaluation/send-back-to-employee`, payload)
      .subscribe({
        next: () => {
          this.showMessage('Assessment sent back to Employee', 'success');
          this.isForwarded = true;
          this.forwardedMessage = 'Send Back To Employee';
        },
        error: (err) => {
          console.error(err);
          this.showMessage(
            err.error?.message || 'Failed to send back to employee',
            'error',
          );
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

  // loadVision() {
  //   const employeeId: any = this.selectedEmployeeId;

  //   const evaluationYear = Number(localStorage.getItem('year')) || 2026;

  //   const evaluationCycle = Number(localStorage.getItem('cycle')) || 1;

  //   this.http
  //     .get(`${this.baseUrl}/kra/development-plan/vision`, {
  //       params: {
  //         employeeId,
  //         evaluationYear,
  //         evaluationCycle,
  //       },
  //     })
  //     .subscribe({
  //       next: (res: any) => {
  //         this.employeeVision = res.data || '';
  //       },
  //       error: (err) => {
  //         console.error(err);
  //       },
  //     });
  // }

  onEmployeeChange() {
    if (!this.selectedEmployeeId) {
      this.groupedData = [];
      this.hrFinalComment = '';
      this.employeeVision = '';
      this.isForwarded = false;
      this.deltaFlagged = false;
      this.deltaValue = null;
      return;
    }

    this.checkElapsedDays();
  }

  sendReopenRequest() {
    if (!this.selectedEmployeeId) {
      this.showMessage('Please select an employee', 'error');
      return;
    }

    const payload = {
      employeeId: this.selectedEmployeeId,
      year: Number(localStorage.getItem('year')) || 2026,
      cycle: Number(localStorage.getItem('cycle')) || 1,
    };

    this.http
      .post(`${this.baseUrl}/evaluation/reopen-request`, payload)
      .subscribe({
        next: () => {
          this.showEscalationModal = false;

          this.showMessage('Reopen request sent successfully.', 'success');
        },
        error: (err) => {
          this.showMessage(
            err.error?.message || 'Failed to send reopen request',
            'error',
          );
        },
      });
  }

  validateHrComment(row: any) {
    const text = (row.hrComment || '').trim();

    if (!text) {
      this.hrCommentIssues[row.kpiId] = [];
      return;
    }

    this.http
      .post<any>('http://localhost:8090/api/text-validation/validate', {
        text,
        type: 'COMMENT',
      })
      .subscribe({
        next: (res) => {
          this.hrCommentIssues[row.kpiId] = res.valid ? [] : res.issues;
        },
        error: () => {
          this.hrCommentIssues[row.kpiId] = [];
        },
      });
  }

  validateHrFinalComment() {
    const text = (this.hrFinalComment || '').trim();

    if (!text) {
      this.hrFinalCommentIssues = [];
      return;
    }

    this.http
      .post<any>('http://localhost:8090/api/text-validation/validate', {
        text,
        type: 'COMMENT',
      })
      .subscribe({
        next: (res) => {
          this.hrFinalCommentIssues = res.valid ? [] : res.issues;
        },
        error: () => {
          this.hrFinalCommentIssues = [];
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
    return (kra.kpis || []).reduce(
      (sum: number, kpi: any) => sum + Number(kpi.weightage || 0),
      0,
    );
  }

  openDeltaModal() {
    if (this.isEscalationExpired) {
      return;
    }
    this.deltaComment = '';
    this.showDeltaModal = true;
  }

  closeDeltaModal() {
    this.showDeltaModal = false;
  }
}
