import { Component } from '@angular/core';
import { KraService } from '../../services/kra.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Kra } from '../../models/kra.model';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';
import { HostListener } from '@angular/core';

@Component({
  selector: 'app-supervisor-dashboard',
  imports: [FormsModule, CommonModule],
  templateUrl: './supervisor-dashboard.html',
  styleUrl: './supervisor-dashboard.css',
})
export class SupervisorDashboard {
  kras: any[] = [];
  groupedData: { [key: number]: any[] } = {};
  filteredGroupedData: { [key: number]: any[] } = {};
  showFinalizeButton: boolean = false;

  openKraId: number | null = null;

  employees: any[] = [];
  selectedEmployeeId: number | '' = '';
  approvalExpired = false;

  showCommentModal = false;
  selectedKpi: any = null;
  selectedKra: any = null;
  kraComment = '';
  showKraModal = false;
  commentText = '';
  showFinalizeModal = false;
  showKraApproveModal = false;
  showKpiApproveModal = false;
  approveCommentText = '';
  selectedKpiForApprove: any = null;
  approveComment = '';
  selectedKraForApprove: any = null;
  employeeSearch = '';
  filteredEmployees: any[] = [];
  showEmployeeDropdown = false;
  message: string = '';
  commentIssues: string[] = [];
  kraCommentIssues: string[] = [];
  approveCommentIssues: string[] = [];
  approveKpiCommentIssues: string[] = [];
  messageType: 'success' | 'error' | '' = '';

  private baseUrl = 'http://localhost:8090/api/v1';

  constructor(
    private http: HttpClient,
    private route: ActivatedRoute,
    private router: Router,
  ) {}

  @HostListener('document:click', ['$event'])
  closeDropdown(event: MouseEvent) {
    const target = event.target as HTMLElement;

    if (!target.closest('.search-dropdown')) {
      this.showEmployeeDropdown = false;
    }
  }

  ngOnInit() {
    this.route.paramMap.subscribe((params) => {
      this.selectedEmployeeId = Number(params.get('employeeId'));
      this.loadSubmittedKras();
    });
  }

  loadSubmittedKras() {
    this.http
      .get(`${this.baseUrl}/kra/temp/submitted`)
      .subscribe((res: any) => {
        const data = res.data ?? res;
        this.kras = data;

        const grouped: any = {};

        const employeeMap = new Map();

        data.forEach((kra: any) => {
          if (!grouped[kra.employeeId]) {
            grouped[kra.employeeId] = [];
          }
          grouped[kra.employeeId].push(kra);
        });

        this.groupedData = { ...grouped };

        const supervisorId = Number(localStorage.getItem('userId'));

        this.http
          .get(`${this.baseUrl}/users/getAll`)
          .subscribe((userRes: any) => {
            const users = userRes.data ?? userRes;

            this.employees = users.filter(
              (user: any) =>
                user.supervisorId === supervisorId && grouped[user.id],
            );

            this.filteredEmployees = [...this.employees];
          });

        if (this.selectedEmployeeId) {
          this.filteredGroupedData = {
            [this.selectedEmployeeId]: grouped[this.selectedEmployeeId],
          };

          const kras = this.filteredGroupedData[this.selectedEmployeeId] || [];

          this.showFinalizeButton =
            kras.length > 0 && kras.every((k: any) => k.status === 'APPROVED');
        } else {
          this.filteredGroupedData = {};
          this.showFinalizeButton = false;
        }
      });
  }

  filterEmployees() {
    const search = this.employeeSearch.toLowerCase().trim();

    this.filteredEmployees = this.employees.filter((emp: any) =>
      `${emp.firstName} ${emp.lastName}`.toLowerCase().includes(search),
    );
  }

  selectEmployee(emp: any) {
    this.selectedEmployeeId = emp.id;

    this.employeeSearch = `${emp.firstName} ${emp.lastName}`;

    this.showEmployeeDropdown = false;

    this.filterByEmployee();
  }

  getEmployeeName(employeeId: number | null): string {
    if (!employeeId) {
      return '';
    }

    const emp = this.employees.find((e: any) => e.id === employeeId);

    return emp ? `${emp.firstName} ${emp.lastName}` : '';
  }

  canFinalize(): boolean {
    if (!this.selectedEmployeeId) {
      return false;
    }

    const kras = this.filteredGroupedData[this.selectedEmployeeId] || [];

    if (kras.length === 0) {
      return false;
    }

    const allApproved = kras.every((k: any) => k.status === 'APPROVED');

    const alreadyFinalized = kras.every(
      (k: any) => k.stage === 'SUPERVISOR_FINALIZED' || k.stage === 'HR_REVIEW',
    );

    return allApproved && !alreadyFinalized;
  }
  filterByEmployee() {
    if (!this.selectedEmployeeId) {
      this.filteredGroupedData = {};
      return;
    }

    this.filteredGroupedData = {
      [this.selectedEmployeeId]: this.groupedData[this.selectedEmployeeId],
    };
  }

  reloadWorkflow() {
    const year = Number(localStorage.getItem('year')) || 2026;
    const cycle = Number(localStorage.getItem('cycle')) || 1;

    console.log('YEAR:', year);
    console.log('CYCLE:', cycle);

    this.http
      .get(
        `${this.baseUrl}/workflow/getAllowedActions?year=${year}&cycle=${cycle}`,
      )
      .subscribe({
        next: (res: any) => {
          console.log('Workflow response:', res);

          const workflow = res.data ?? res;

          console.log('Allowed Actions:', workflow.allowedActions);

          localStorage.setItem(
            'allowedActions',
            JSON.stringify(workflow.allowedActions ?? []),
          );

          localStorage.setItem('role', workflow.role);

          window.location.reload();
        },
        error: (err) => {
          console.error('Workflow API failed:', err);
        },
      });
  }

  finalizeAll() {
    if (!this.selectedEmployeeId) return;

    const kras = this.groupedData[this.selectedEmployeeId];
    if (!kras || kras.length === 0) return;

    const sample = kras[0];

    const payload = {
      employeeId: this.selectedEmployeeId,
      year: Number(localStorage.getItem('year')) || 2026,
      cycle: Number(localStorage.getItem('cycle')) || 1,
    };

    this.http
      .post(`${this.baseUrl}/kra/temp/finalize-structure`, payload)
      .subscribe({
        next: () => {
          this.showMessage('Structure finalized successfully', 'success');

          this.reloadWorkflow();
        },
        error: (err) => {
          this.showMessage(err.error?.message || 'Finalize failed', 'error');
        },
      });
  }

  toggleKra(kraId: number) {
    this.openKraId = this.openKraId === kraId ? null : kraId;
  }

  submitKpiApprove() {
    if (this.approveKpiCommentIssues.length > 0) {
      this.showMessage(
        'Please fix the validation errors before submitting.',
        'error',
      );
      return;
    }
    if (!this.approveCommentText.trim()) {
      this.showMessage('Approval comment is required', 'error');
      return;
    }

    const payload = {
      kpiId: this.selectedKpiForApprove.kpiId,
      approve: true,
      comment: this.approveCommentText.trim(),
    };

    this.http.post(`${this.baseUrl}/kpi/temp/review`, payload).subscribe({
      next: () => {
        this.showMessage('KPI approved', 'success');
        this.closeApproveModal();
        this.loadSubmittedKras();
      },
      error: () => {
        this.showMessage('Failed to approve KPI', 'error');
      },
    });
  }

  openCommentModal(kpi: any) {
    this.selectedKpi = kpi;
    this.showCommentModal = true;
  }

  openKraRejectModal(kra: any) {
    this.selectedKra = kra;
    this.showKraModal = true;
  }

  closeKraModal() {
    this.showKraModal = false;
    this.kraComment = '';
    this.selectedKra = null;
    this.kraCommentIssues = [];
  }

  closeModal() {
    this.commentText = '';
    this.commentIssues = [];
    this.showCommentModal = false;
    this.selectedKpi = null;
  }

  openKraApproveModal(kra: any) {
    this.selectedKraForApprove = kra;
    this.approveComment = '';
    this.showKraApproveModal = true;
  }

  closeKraApproveModal() {
    this.showKraApproveModal = false;
    this.approveComment = '';
    this.approveCommentIssues = [];
    this.selectedKraForApprove = null;
  }

  openApproveModal(kpi: any) {
    this.selectedKpiForApprove = kpi;
    this.approveCommentText = '';
    this.showKpiApproveModal = true;
  }

  closeApproveModal() {
    this.showKpiApproveModal = false;
    this.approveCommentText = '';
    this.approveKpiCommentIssues = [];
    this.selectedKpiForApprove = null;
  }

  submitKpiReview(approve: boolean) {
    if (this.commentIssues.length > 0) {
      this.showMessage(
        'Please fix the validation errors before submitting.',
        'error',
      );
      return;
    }
    console.log('Selected KPI:', this.selectedKpi);
    console.log('Comment:', this.commentText);

    if (!approve && !this.commentText.trim()) {
      this.showMessage('Comment is required for rejection', 'error');
      return;
    }

    const payload = {
      kpiId: this.selectedKpi?.kpiId,
      approve: approve,
      comment: this.commentText.trim(),
    };

    console.log('Sending payload:', payload);

    this.http.post(`${this.baseUrl}/kpi/temp/review`, payload).subscribe({
      next: () => {
        this.showMessage('KPI rejected', 'success');
        this.closeModal();
        this.loadSubmittedKras();
      },
      error: (err) => {
        console.error('ERROR:', err);
        this.showMessage(err.error?.message || 'Action failed', 'error');
      },
    });
  }

  submitKraApprove() {
    if (this.approveCommentIssues.length > 0) {
      this.showMessage(
        'Please fix the validation errors before submitting.',
        'error',
      );
      return;
    }
    if (!this.approveComment.trim()) {
      this.showMessage('Approval comment is required', 'error');
      return;
    }

    const payload = {
      tempKraId: this.selectedKraForApprove.kraId,
      comment: this.approveComment.trim(),
    };

    this.http.post(`${this.baseUrl}/kra/temp/approve-kra`, payload).subscribe({
      next: () => {
        this.showMessage('KRA approved successfully', 'success');
        this.closeKraApproveModal();
        this.loadSubmittedKras();
      },
      error: (err) => {
        this.showMessage(
          err.error?.message || 'Failed to approve KRA',
          'error',
        );
      },
    });
  }

  editKpi(kpi: any) {
    localStorage.setItem('editKpi', JSON.stringify(kpi));
    this.router.navigate(['/dashboard/employee/add-kpi']);
  }

  submitKraReject() {
    if (this.kraCommentIssues.length > 0) {
      this.showMessage(
        'Please fix the validation errors before submitting.',
        'error',
      );
      return;
    }
    if (!this.kraComment.trim()) {
      this.showMessage('Comment is required', 'error');
      return;
    }

    const payload = {
      tempKraId: this.selectedKra.kraId,
      comment: this.kraComment.trim(),
    };

    this.http
      .post(`${this.baseUrl}/kra/temp/reject-all`, payload, {
        responseType: 'text',
      })
      .subscribe({
        next: (res) => {
          this.showMessage(res || 'KRA rejected', 'success');
          this.closeKraModal();
          this.loadSubmittedKras();
        },
        error: (err) => {
          console.error(err);

          let errorMessage = 'Failed to reject KRA';

          if (typeof err.error === 'string') {
            try {
              const parsed = JSON.parse(err.error);
              errorMessage = parsed.message || errorMessage;
            } catch {
              errorMessage = err.error;
            }
          } else {
            errorMessage = err.error?.message || errorMessage;
          }

          this.showMessage(errorMessage, 'error');
        },
      });
  }

  openFinalizeModal() {
    this.showFinalizeModal = true;
  }

  closeFinalizeModal() {
    this.showFinalizeModal = false;
  }

  confirmFinalizeAll() {
    this.showFinalizeModal = false;
    this.finalizeAll();
  }

  checkEscalation(employeeId: number) {
    const year = Number(localStorage.getItem('year')) || 2026;
    const cycle = Number(localStorage.getItem('cycle')) || 1;

    this.http
      .get(`${this.baseUrl}/employeeCycleStatus`, {
        params: {
          employeeId,
          year,
          cycle,
        },
      })
      .subscribe((statusRes: any) => {
        const stage = statusRes.data.stage;

        this.http
          .get(`${this.baseUrl}/employeeCycleTransitionHistory`, {
            params: {
              employeeId,
              year,
              cycle,
              stage,
            },
          })
          .subscribe((historyRes: any) => {
            const performedAt = historyRes.data.performedAt;

            this.http
              .get(`${this.baseUrl}/escalation/rules`)
              .subscribe((ruleRes: any) => {
                const rules = ruleRes.data ?? [];

                const rule = rules.find((r: any) => r.workflowStage === stage);

                if (!rule) {
                  this.approvalExpired = false;
                  return;
                }

                const diff =
                  (Date.now() - new Date(performedAt).getTime()) /
                  (1000 * 60 * 60 * 24);

                this.approvalExpired = diff > rule.escalationAfterDays;
              });
          });
      });
  }

  validateRejectComment() {
    if (!this.commentText?.trim()) {
      this.commentIssues = [];
      return;
    }

    this.http
      .post<any>(`http://localhost:8090/api/text-validation/validate`, {
        text: this.commentText,
        type: 'COMMENT',
      })
      .subscribe((res) => {
        this.commentIssues = res.issues || [];
      });
  }

  validateKraRejectComment() {
    if (!this.kraComment?.trim()) {
      this.kraCommentIssues = [];
      return;
    }

    this.http
      .post<any>(`http://localhost:8090/api/text-validation/validate`, {
        text: this.kraComment,
        type: 'COMMENT',
      })
      .subscribe((res) => {
        this.kraCommentIssues = res.issues || [];
      });
  }

  validateApproveComment() {
    if (!this.approveComment?.trim()) {
      this.approveCommentIssues = [];
      return;
    }

    this.http
      .post<any>(`http://localhost:8090/api/text-validation/validate`, {
        text: this.approveComment,
        type: 'COMMENT',
      })
      .subscribe((res) => {
        this.approveCommentIssues = res.issues || [];
      });
  }

  validateApproveKpiComment() {
    if (!this.approveCommentText?.trim()) {
      this.approveKpiCommentIssues = [];
      return;
    }

    this.http
      .post<any>(`http://localhost:8090/api/text-validation/validate`, {
        text: this.approveCommentText,
        type: 'COMMENT',
      })
      .subscribe((res) => {
        this.approveKpiCommentIssues = res.issues || [];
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
