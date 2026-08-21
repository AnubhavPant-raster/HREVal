import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { HostListener } from '@angular/core';

@Component({
  selector: 'app-supervisor-assessment',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './supervisor-assessment.html',
  styleUrl: './supervisor-assessment.css',
})
export class SupervisorAssessment implements OnInit {
  selectedEmployeeId: number | null = null;
  employees: any[] = [];
  employeesLoaded = false;

  groupedData: any[] = [];
  openKraIndex: number | null = null;
  showFinalizeModal = false;
  dropdownOpen = false;
  employeeSearch = '';
  filteredEmployees: any[] = [];
  employeeDetails: any = {};
  isEscalationExpired = false;

  showEscalationModal = false;

  escalationMessage = '';

  showEmployeeDropdown = false;

  isSubmitted = false;
  currentCycle: number | null = null;

  isFinalized = false;
  supervisorRecommendation: string = '';
  message: string = '';
  showSubmitModal = false;
  softTalents: string = '';
  employeeVision: string = '';
  isSendingRequest = false;
  supervisorRecommendationIssues: string[] = [];

  supervisorCommentIssues: { [kpiId: number]: string[] } = {};
  messageType: 'success' | 'error' | '' = '';

  private baseUrl = 'http://localhost:8090/api/v1';

  constructor(private http: HttpClient) {}

  ngOnInit() {}

  @HostListener('document:click', ['$event'])
  closeDropdown(event: MouseEvent) {
    const target = event.target as HTMLElement;

    if (!target.closest('.search-dropdown')) {
      this.showEmployeeDropdown = false;
    }
  }
  loadSupervisorData() {
    const year = Number(localStorage.getItem('year')) || 2026;
    const cycle = Number(localStorage.getItem('cycle')) || 1;

    this.currentCycle = cycle;
    this.groupedData = [];

    this.http
      .get(`${this.baseUrl}/assessment/supervisor-assessment`, {
        params: {
          employeeId: this.selectedEmployeeId!,
          year,
          cycle,
        },
      })
      .subscribe({
        next: (res: any) => {
          const data = res.data ?? res;

          console.log('Supervisor Assessment Response:', data);

          this.groupedData = this.groupByKra(data);

          this.isSubmitted = data.some((d: any) => d.stage === 'HR_REVIEW');

          this.isFinalized = data.some(
            (d: any) =>
              d.stage === 'DIRECTOR_REVIEW' ||
              d.stage === 'HR_REVIEW' ||
              d.stage === 'FINALIZED' ||
              d.stage === 'LOCKED',
          );
        },

        error: (err) => {
          console.error('Failed', err);

          this.groupedData = [];
          this.isSubmitted = false;
          this.isFinalized = false;

          this.showMessage(
            err.error?.message || 'Failed to load supervisor assessment data',
            'error',
          );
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
            this.escalationMessage =
              'Escalation days have exceeded. Evaluation is now read-only.';

            this.showEscalationModal = true;
          }

          this.loadSoftTalents();
          this.loadVision();
          this.loadSupervisorData();
        },
        error: (err) => {
          console.error(err);

          this.loadSoftTalents();
          this.loadVision();
          this.loadSupervisorData();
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

  finalizeEvaluation() {
    if (this.isEscalationExpired) {
      return;
    }
    if (!this.supervisorRecommendation.trim()) {
      this.showMessage('Please enter recommendation', 'error');
      return;
    }

    const payload = {
      employeeId: this.selectedEmployeeId,
      year: Number(localStorage.getItem('year')) || 2026,
      cycle: this.currentCycle,
      supervisorRecommendation: this.supervisorRecommendation,
    };

    this.http
      .post(`${this.baseUrl}/evaluation/supervisor-finalize`, payload)
      .subscribe({
        next: () => {
          this.showMessage('Finalized successfully', 'success');

          this.isFinalized = true;
        },
        error: (err) => {
          this.showMessage(err.error?.message || 'Finalize failed', 'error');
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

  toggleKra(index: number) {
    this.openKraIndex = this.openKraIndex === index ? null : index;
  }

  onEnter(row: any, score: number, kraIndex: number, rowIndex: number) {
    if (!score) return;

    this.saveSupervisor(row);

    this.focusNextRow(kraIndex, rowIndex);
  }

  saveComment(row: any) {
    const payload = {
      employeeId: this.selectedEmployeeId,
      kpiId: row.kpiId,
      score: row.supervisorScore,
      comment: row.supervisorComment || '',
      year: Number(localStorage.getItem('year')) || 2026,
      cycle: this.currentCycle,
    };

    this.http
      .post(`${this.baseUrl}/assessment/supervisor-score`, payload)
      .subscribe();
  }

  saveSupervisor(row: any) {
    if (this.supervisorCommentIssues[row.kpiId]?.length) {
      return;
    }

    if (this.isEscalationExpired) {
      return;
    }
    if (this.isSubmitted || this.isFinalized) return;

    if (row.selfScore == null) return;

    if (row.supervisorScore == null) return;

    const comment = row.supervisorComment?.trim() || '';

    if (
      row._lastSavedScore === row.supervisorScore &&
      row._lastSavedComment === comment
    ) {
      return;
    }

    const payload = {
      employeeId: this.selectedEmployeeId,
      kpiId: row.kpiId,
      score: row.supervisorScore,
      comment: comment || '',
      year: Number(localStorage.getItem('year')) || 2026,
      cycle: this.currentCycle,
    };

    this.http
      .post(`${this.baseUrl}/assessment/supervisor-score`, payload)
      .subscribe({
        next: () => {
          row._lastSavedScore = row.supervisorScore;
          row._lastSavedComment = comment;

          console.log('Saved comment');
        },
        error: (err) => {
          console.error(err);
        },
      });
  }

  focusNextRow(kraIndex: number, rowIndex: number) {
    const nextRowIndex = rowIndex + 1;
    const currentKra = this.groupedData[kraIndex];

    if (nextRowIndex >= currentKra.kpis.length) return;

    setTimeout(() => {
      const inputs = document.querySelectorAll('input');

      let flatIndex = 0;

      for (let i = 0; i < kraIndex; i++) {
        flatIndex += this.groupedData[i].kpis.length;
      }

      flatIndex += nextRowIndex;

      const nextInput = inputs[flatIndex] as HTMLInputElement;

      if (nextInput && !nextInput.disabled) {
        nextInput.focus();
      }
    }, 100);
  }

  showModal() {
    if (this.isEscalationExpired) {
      return;
    }
    if (this.hasIncompleteRatings()) {
      this.showMessage('Please enter supervisor ratings for all KPIs', 'error');
      return;
    }

    this.showSubmitModal = true;
  }

  submitSupervisorEvaluation() {
    if (!this.selectedEmployeeId) return;

    if (this.currentCycle == null) {
      this.showMessage('Cycle not found', 'error');
      return;
    }

    const params = {
      employeeId: this.selectedEmployeeId,
      year: Number(localStorage.getItem('year')) || 2026,
      cycle: this.currentCycle,
    };

    this.http
      .post(`${this.baseUrl}/evaluation/submit-supervisor`, null, {
        params,
      })
      .subscribe({
        next: () => {
          this.showMessage(
            'Supervisor evaluation submitted successfully',
            'success',
          );
          this.isSubmitted = true;
        },
        error: (err) => {
          this.showMessage(err.error?.message || 'Submission failed', 'error');
        },
      });
  }

  loadEmployees() {
    if (this.employeesLoaded) return;

    const supervisorId = localStorage.getItem('userId');

    if (!supervisorId) {
      this.showMessage('Supervisor not found', 'error');
      return;
    }

    this.http
      .get(`${this.baseUrl}/users/supervisor/employees`, {
        params: {
          supervisorId: supervisorId,
        },
      })
      .subscribe({
        next: (res: any) => {
          const users = res.data ?? [];

          this.employees = users.map((u: any) => ({
            id: u.id,
            name: u.firstName + ' ' + u.lastName,
            firstName: u.firstName,
            lastName: u.lastName,
            designation: u.designation,
            department: u.department,
            supervisorName: u.supervisorName,
          }));

          this.filteredEmployees = [...this.employees];

          this.employeesLoaded = true;

          console.log('Supervisor Employees:', this.employees);
        },

        error: (err) => {
          console.error(err);
          this.showMessage('Failed to load employees', 'error');
        },
      });
  }

  hasIncompleteRatings(): boolean {
    return this.groupedData.some((kra: any) =>
      kra.kpis.some(
        (row: any) =>
          row.selfScore != null &&
          (row.supervisorScore == null || row.supervisorScore === ''),
      ),
    );
  }

  openFinalizeModal() {
    if (this.isEscalationExpired) {
      return;
    }
    if (!this.supervisorRecommendation.trim()) {
      this.showMessage('Please enter recommendation', 'error');
      return;
    }

    this.showFinalizeModal = true;
  }

  closeFinalizeModal() {
    this.showFinalizeModal = false;
  }

  confirmFinalizeEvaluation() {
    if (this.supervisorRecommendationIssues.length) {
      this.showMessage(
        'Please resolve Supervisor Recommendation validation errors.',
        'error',
      );
      return;
    }
    if (this.isEscalationExpired) {
      return;
    }
    this.showFinalizeModal = false;
    this.finalizeEvaluation();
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

  loadVision() {
    const employeeId: any = this.selectedEmployeeId;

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

  toggleDropdown() {
    this.dropdownOpen = !this.dropdownOpen;

    if (this.dropdownOpen) {
      this.loadEmployees();
      this.filteredEmployees = [...this.employees];
    }
  }

  filterEmployees() {
    const search = this.employeeSearch.toLowerCase().trim();

    this.filteredEmployees = this.employees.filter((emp: any) =>
      emp.name.toLowerCase().includes(search),
    );
  }

  selectEmployee(emp: any) {
    this.selectedEmployeeId = emp.id;

    this.employeeSearch = emp.name;
    this.employeeDetails = emp;

    this.showEmployeeDropdown = false;

    this.onEmployeeChange();
  }

  getSelectedEmployeeName() {
    return this.employees.find((e) => e.id === this.selectedEmployeeId)?.name;
  }

  closeSubmitModal() {
    this.showSubmitModal = false;
  }

  confirmSubmitSupervisorEvaluation() {
    if (this.isEscalationExpired) {
      return;
    }
    const params = {
      employeeId: this.selectedEmployeeId!,
      year: Number(localStorage.getItem('year')) || 2026,
      cycle: this.currentCycle!,
    };

    this.http
      .post(`${this.baseUrl}/evaluation/submit-supervisor`, null, {
        params,
      })
      .subscribe({
        next: () => {
          this.showMessage(
            'Supervisor evaluation submitted successfully',
            'success',
          );

          this.isSubmitted = true;
          this.closeSubmitModal();
        },
        error: (err) => {
          this.showMessage(err.error?.message || 'Submission failed', 'error');

          this.closeSubmitModal();
        },
      });
  }
  onEmployeeChange() {
    if (!this.selectedEmployeeId) {
      this.groupedData = [];
      return;
    }

    this.checkElapsedDays();
  }

  getTotalWeightage(kra: any): number {
    return (kra.kpis || []).reduce(
      (sum: number, kpi: any) => sum + Number(kpi.weightage || 0),
      0,
    );
  }
  sendReopenRequest() {
    if (!this.selectedEmployeeId) {
      this.showMessage('Please select an employee first.', 'error');
      return;
    }

    this.isSendingRequest = true;

    const payload = {
      employeeId: this.selectedEmployeeId,
      year: Number(localStorage.getItem('year')) || 2026,
      cycle: Number(localStorage.getItem('cycle')) || 1,
    };

    this.http
      .post(`${this.baseUrl}/evaluation/reopen-request`, payload)
      .subscribe({
        next: () => {
          this.isSendingRequest = false;
          this.showEscalationModal = false;

          this.showMessage('Open group request sent successfully.', 'success');
        },

        error: (err) => {
          this.isSendingRequest = false;

          this.showMessage(
            err.error?.message || 'Failed to send reopen request.',
            'error',
          );
        },
      });
  }
  validateText(
    text: string,
    type: string,
    callback: (issues: string[]) => void,
  ) {
    if (!text?.trim()) {
      callback([]);
      return;
    }

    this.http
      .post<any>('http://localhost:8090/api/text-validation/validate', {
        text,
        type,
      })
      .subscribe({
        next: (res) => {
          callback(res.issues || []);
        },
        error: () => callback([]),
      });
  }

  validateSupervisorComment(row: any) {
    this.validateText(row.supervisorComment, 'COMMENT', (issues) => {
      this.supervisorCommentIssues[row.kpiId] = issues;
    });
  }

  validateSupervisorRecommendation() {
    this.validateText(this.supervisorRecommendation, 'COMMENT', (issues) => {
      this.supervisorRecommendationIssues = issues;
    });
  }
}
