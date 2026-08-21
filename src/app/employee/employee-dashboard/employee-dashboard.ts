import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { KraService } from '../../services/kra.service';
import { WorkflowService } from '../../services/workflow.service';
import { Router } from '@angular/router';
import { FormsModule, NgForm } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-employee-dashboard',
  imports: [CommonModule, FormsModule],
  templateUrl: './employee-dashboard.html',
  styleUrl: './employee-dashboard.css',
})
export class EmployeeDashboard {
  kras: any[] = [];
  openKraId: number | null = null;
  showEditModal = false;
  editingKra: any = null;
  message: string = '';
  showSubmitModal = false;
  messageType: 'success' | 'error' | '' = '';
  softTalents: string = '';
  nextYearVision: string = '';
  showEscalationModal = false;
  isEscalationExpired = false;
  escalationMessage = '';
  isSendingRequest = false;
  kraIssues: string[] = [];
  kpiIssues: { [index: number]: string[] } = {};
  private baseUrl = 'http://localhost:8090/api/v1';
  softTalentIssues: string[] = [];
  isValidatingSoftTalent = false;

  constructor(
    private kraService: KraService,
    public workflow: WorkflowService,
    private router: Router,
    private http: HttpClient,
  ) {}

  ngOnInit() {
    this.checkElapsedDays();
  }

  loadWorkflowAndThenLoadKras() {
    const year = Number(localStorage.getItem('year'));
    const cycle = Number(localStorage.getItem('cycle'));
    this.http
      .get(
        `${this.baseUrl}/workflow/getAllowedActions?year=${year}&cycle=${cycle}`,
      )
      .subscribe((res: any) => {
        const workflow = res.data ?? res;

        localStorage.setItem(
          'allowedActions',
          JSON.stringify(workflow.allowedActions ?? []),
        );

        this.loadKras();
      });
  }

  loadWorkflow() {
    this.kraService.getWorkflow(2026, 1).subscribe({
      next: (res: any) => {
        const workflow = res.data ?? res;

        localStorage.setItem(
          'allowedActions',
          JSON.stringify(workflow.allowedActions ?? []),
        );

        localStorage.setItem('role', workflow.role);

        this.loadKras();
      },
      error: () => {
        this.showMessage('Workflow load failed', 'error');
      },
    });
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
          const data = res.data ?? res;

          console.log(`data's value:`, data.data);

          if (data.data === null) {
            this.softTalents = '';
          } else {
            this.softTalents = data || '';
          }
        },
        error: () => {
          this.softTalents = '';
        },
      });
  }

  saveSoftTalents() {
    if (!this.canEditSoftTalents()) {
      return;
    }

    if (!this.softTalents?.trim()) {
      return;
    }

    if (this.softTalentIssues.length > 0) {
      this.showMessage('Please fix validation issues before saving.', 'error');
      return;
    }

    const payload = {
      evaluationYear: Number(localStorage.getItem('year')),
      evaluationCycle: Number(localStorage.getItem('cycle')),
      softTalents: this.softTalents,
    };

    this.http
      .post(`${this.baseUrl}/kra/development-plan/soft-talents`, payload)
      .subscribe({
        next: () => {
          this.showMessage('Soft Talents saved successfully', 'success');
        },
        error: (err) => {
          this.showMessage(
            err.error?.message || 'Failed to save Soft Talents',
            'error',
          );
        },
      });
  }

  canEditSoftTalents(): boolean {
    return this.workflow.hasAnyAction([
      'CREATE_KRA',
      'ADD_KPI',
      'SUBMIT_KRA',
      'WAIT_FOR_SUPERVISOR_APPROVAL',
      'WAIT_FOR_SELF_ASSESSMENT',
      'EDIT_KRA_KPI',
    ]);
  }

  openEditModal(kra: any) {
    if (this.isEscalationExpired) {
      return;
    }

    this.editingKra = JSON.parse(JSON.stringify(kra));
    this.showEditModal = true;
    this.kraIssues = [];
    this.kpiIssues = {};
  }

  closeEditModal() {
    this.showEditModal = false;
    this.editingKra = null;
    this.kraIssues = [];
    this.kpiIssues = {};
  }

  getKraDisplayStatus(kra: any): string {
    if (kra.templateReviewStatus === 'REJECTED' || kra.status === 'REJECTED') {
      return 'REJECTED';
    }

    const hasRejectedKpi = (kra.kpis || []).some(
      (kpi: any) =>
        kpi.status === 'REJECTED' || kpi.templateReviewStatus === 'REJECTED',
    );

    if (hasRejectedKpi) {
      return 'PARTIALLY_APPROVED';
    }

    return kra.status;
  }

  getKpiDisplayStatus(kpi: any): string {
    if (kpi.templateReviewStatus === 'REJECTED' || kpi.status === 'REJECTED') {
      return 'REJECTED';
    } else if (
      kpi.templateReviewStatus === 'APPROVED' ||
      kpi.status === 'APPROVED'
    ) {
      return 'APPROVED';
    }

    return kpi.status;
  }

  loadKras() {
    const isEvaluation = this.workflow.hasAnyAction([
      'FILL_SELF_REVIEW',
      'SUBMIT_SELF_REVIEW',
    ]);

    const year = Number(localStorage.getItem('year'));
    const cycle = Number(localStorage.getItem('cycle'));

    this.kraService.getKras(year, cycle, isEvaluation).subscribe({
      next: (res: any) => {
        const data = res.data ?? res;

        this.kras = data.map((kra: any) => ({
          ...kra,
          kraId: kra.kraId || kra.id,
          kpis: [],
        }));

        this.kras.forEach((kra: any) => {
          this.kraService.getKpiByEmp(kra.kraId).subscribe({
            next: (kpiRes: any) => {
              kra.kpis = kpiRes.data ?? kpiRes ?? [];
            },
            error: () => {
              kra.kpis = [];
            },
          });
        });

        console.log(this.kras);
      },
      error: () => {
        this.kras = [];
      },
    });
  }

  submitKra(kra: any) {
    if (kra.status === 'DRAFT' || kra.status === 'REJECTED') {
      kra.status = 'SUBMITTED';
    }
  }

  submitAll() {
    if (this.isEscalationExpired) {
      return;
    }
    if (this.getOverallKraTotal() > 100) {
      this.showMessage('Total KRA Weightage should be equal to 100', 'error');
      return;
    }

    if (!String(this.softTalents || '').trim()) {
      this.showMessage('Please enter Soft Talents first', 'error');
      return;
    }

    if (this.softTalentIssues.length > 0) {
      this.showMessage(
        'Please fix the Soft Talents validation errors before submitting.',
        'error',
      );
      return;
    }

    const validationMessage = this.getSubmitValidationMessage();

    if (validationMessage) {
      this.showMessage(validationMessage, 'error');
      return;
    }

    this.showSubmitModal = true;
  }

  validateSoftTalents() {
    if (!this.softTalents?.trim()) {
      this.softTalentIssues = [];
      return;
    }

    this.isValidatingSoftTalent = true;

    this.http
      .post<any>(`http://localhost:8090/api/text-validation/validate`, {
        text: this.softTalents,
        type: 'SOFT_TALENT',
      })
      .subscribe({
        next: (res) => {
          this.softTalentIssues = res.issues || [];
          this.isValidatingSoftTalent = false;
        },

        error: () => {
          this.isValidatingSoftTalent = false;
        },
      });
  }

  getOverallKraTotal(): number {
    return this.kras.reduce((total: number, kra: any) => {
      return total + Number(this.getKraTotalWeight(kra) || 0);
    }, 0);
  }

  getSubmitValidationMessage(): string | null {
    for (const kra of this.kras) {
      if (kra.status === 'REJECTED') {
        return `KRA "${kra.kraTitle}" is rejected. Please update it before submission.`;
      }

      if (kra.status === 'PARTIALLY_APPROVED') {
        return `KRA "${kra.kraTitle}" is partially approved. Please resolve pending issues before submission.`;
      }

      if (kra.templateReviewStatus === 'REJECTED') {
        return `KRA "${kra.kraTitle}" was rejected during template review.`;
      }

      for (const kpi of kra.kpis || []) {
        if (kpi.status === 'REJECTED') {
          return `KPI "${kpi.kpi}" under "${kra.kraTitle}" is rejected.`;
        }

        if (kpi.templateReviewStatus === 'REJECTED') {
          return `KPI "${kpi.kpi}" under "${kra.kraTitle}" was rejected during template review.`;
        }
      }
    }

    return null;
  }

  closeSubmitModal() {
    this.showSubmitModal = false;
  }

  confirmSubmit() {
    const year = Number(localStorage.getItem('year'));
    const cycle = Number(localStorage.getItem('cycle'));

    const payload = {
      evaluationYear: year,
      evaluationCycle: cycle,
    };

    this.kraService.submitKra(payload).subscribe({
      next: () => {
        this.showSubmitModal = false;

        this.showMessage('Submitted successfully', 'success');

        this.loadKras();
      },
      error: (err) => {
        this.showSubmitModal = false;

        this.showMessage(err.error?.message || 'Submission failed', 'error');
      },
    });
  }

  // canSubmit(): boolean {
  //   return !this.kras.some(
  //     (kra) =>
  //       kra.status === 'REJECTED' ||
  //       kra.status === 'DRAFT' ||
  //       kra.status === 'PARTIALLY_APPROVED' ||
  //       kra.templateReviewStatus === 'REJECTED' ||
  //       kra.kpis?.some(
  //         (kpi: any) =>
  //           kpi.status === 'REJECTED' ||
  //           kpi.status === 'DRAFT' ||
  //           kpi.templateReviewStatus === 'REJECTED',
  //       ),
  //   );
  // }

  updateAll(form: NgForm) {
    if (form.invalid) {
      this.showMessage('Please fill all mandatory fields', 'error');

      Object.values(form.controls).forEach((control: any) => {
        control.control.markAsTouched();
      });

      return;
    }

    if (this.kraIssues.length > 0) {
      this.showMessage('Please fix KRA validation errors.', 'error');

      return;
    }

    for (const issues of Object.values(this.kpiIssues)) {
      if (issues.length > 0) {
        this.showMessage('Please fix KPI validation errors.', 'error');

        return;
      }
    }
    if (this.isEscalationExpired) {
      return;
    }
    if (!this.editingKra) return;

    const kraPayload = {
      kraId: this.editingKra.kraId,
      kraTitle: this.editingKra.kraTitle,
    };

    this.http.post(`${this.baseUrl}/kra/temp/update`, kraPayload).subscribe({
      next: () => {
        this.updateKpisSequentially(0);
      },
      error: (err) => {
        this.showMessage(err.error?.message || 'KRA update failed', 'error');
      },
    });
  }

  validateKraTitle() {
    if (!this.editingKra?.kraTitle?.trim()) {
      this.kraIssues = [];
      return;
    }

    this.http
      .post<any>(`http://localhost:8090/api/text-validation/validate`, {
        text: this.editingKra.kraTitle,
        type: 'KRA',
      })
      .subscribe((res) => {
        this.kraIssues = res.issues || [];
      });
  }

  validateKpi(index: number) {
    const value = this.editingKra.kpis[index].kpi;

    if (!value?.trim()) {
      this.kpiIssues[index] = [];
      return;
    }

    this.http
      .post<any>(`http://localhost:8090/api/text-validation/validate`, {
        text: value,
        type: 'KPI',
      })
      .subscribe((res) => {
        this.kpiIssues[index] = res.issues || [];
      });
  }

  updateKpisSequentially(index: number) {
    if (index >= this.editingKra.kpis.length) {
      this.showMessage('Updated successfully', 'success');
      this.closeEditModal();
      this.loadKras();
      return;
    }

    const kpi = this.editingKra.kpis[index];

    const payload = {
      kpiId: kpi.kpiId || kpi.id,
      kpi: kpi.kpi,
      weightage: kpi.weightage,
    };

    this.http.post(`${this.baseUrl}/kpi/temp/update`, payload).subscribe({
      next: () => {
        this.updateKpisSequentially(index + 1);
      },
      error: (err) => {
        this.showMessage(err.error?.message || 'KPI update failed', 'error');
      },
    });
  }

  getKraWeight(kra: any): number {
    if (!kra.kpis) return 0;

    return kra.kpis.reduce(
      (sum: number, k: any) => sum + (k.weightage || 0),
      0,
    );
  }

  getTotalKraWeight(): number {
    return this.kras.reduce((sum, k) => sum + this.getKraWeight(k), 0);
  }

  getTotalKpiWeight(): number {
    return this.kras.reduce((sum, kra) => {
      return (
        sum +
        (kra.kpis || []).reduce(
          (kSum: number, k: any) => kSum + (k.weightage || 0),
          0,
        )
      );
    }, 0);
  }

  editKpi(kpi: any) {
    if (this.isEscalationExpired) {
      return;
    }
    localStorage.setItem('editKpi', JSON.stringify(kpi));
    this.router.navigate(['/dashboard/employee/add-kpi']);
  }

  getTotalSelfScore(): number {
    return this.kras.reduce((sum, kra) => {
      return (
        sum +
        (kra.kpis || []).reduce(
          (kSum: number, k: any) => kSum + (k.selfScore || 0),
          0,
        )
      );
    }, 0);
  }

  toggleKra(kraId: number) {
    this.openKraId = this.openKraId === kraId ? null : kraId;
  }

  getKraTotalWeight(kra: any): number {
    if (!kra.kpis) return 0;

    return kra.kpis.reduce(
      (sum: number, k: any) => sum + (k.weightage || 0),
      0,
    );
  }

  checkElapsedDays() {
    const employeeId = Number(localStorage.getItem('userId'));
    const evaluationYear = Number(localStorage.getItem('year')) || 2026;
    const evaluationCycle = Number(localStorage.getItem('cycle')) || 1;

    this.http
      .get(`${this.baseUrl}/cycleStatus/elapsed-days`, {
        params: {
          employeeId,
          evaluationYear,
          evaluationCycle,
        },
      })
      .subscribe({
        next: (res: any) => {
          const data = res.data ?? res;

          const elapsedDays = Number(data.remainingDays);

          if (elapsedDays > 0) {
            this.isEscalationExpired = true;

            this.escalationMessage =
              'Your escalation days have exceeded. Please contact HR.';
            this.showEscalationModal = true;

            return;
          }

          this.isEscalationExpired = false;

          this.loadSoftTalents();

          if (!this.workflow.getActions().length) {
            this.loadWorkflowAndThenLoadKras();
          } else {
            this.loadKras();
          }
        },
        error: (err) => {
          this.showMessage(
            err.error?.message || 'Unable to verify escalation status',
            'error',
          );
        },
      });
  }

  sendReopenRequest() {
    this.isSendingRequest = true;

    const payload = {
      employeeId: Number(localStorage.getItem('userId')),
      year: Number(localStorage.getItem('year')),
      cycle: Number(localStorage.getItem('cycle')),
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
            err.error?.message || 'Failed to send request.',
            'error',
          );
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
