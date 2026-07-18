import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-approve-kpi',
  imports: [CommonModule, FormsModule],
  templateUrl: './approve-kpi.html',
  styleUrl: './approve-kpi.css',
})
export class ApproveKpi {
  pendingKpis: any[] = [];
  loading = false;
  message: string = '';
  messageType: 'success' | 'error' | '' = '';
  employees: any[] = [];
  selectedEmployeeId: number | null = null;
  showRejectModal = false;
  showApproveModal = false;
  showApproveAllModal = false;
  showRejectAllModal = false;
  selectedKpiForApproval: any = null;
  rejectComment = '';
  selectedKpiForReject: any = null;
  filteredKpis: any[] = [];

  private baseUrl = 'http://localhost:8090/api/v1';

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.loadPendingKpis();
  }

  loadPendingKpis() {

    this.loading = true;

    this.http.get(`${this.baseUrl}/templateKpi/pending-review`).subscribe({
      next: (res: any) => {
        const allKpis = res.data ?? [];

        this.pendingKpis = res.data ?? [];

        this.filteredKpis = [...this.pendingKpis];

        this.loading = false;
      },
      error: (err) => {
        console.error('Failed loading KPIs', err);

        this.pendingKpis = [];
        this.filteredKpis = [];
        this.loading = false;
      },
    });
  }

  // approveKpi(kpi: any) {
  //   if (!confirm(`Approve "${kpi.kpi}"?`)) {
  //     return;
  //   }

  //   this.http
  //     .put(`${this.baseUrl}/templateKpi/approve-review?tempKpiId=${kpi.id}`, {})
  //     .subscribe({
  //       next: (res: any) => {
  //         alert(res.message || 'KPI approved successfully');
  //         this.loadPendingKpis();
  //       },
  //       error: (err) => {
  //         console.error(err);
  //         alert(err.error?.message || 'Failed to approve KPI');
  //       },
  //     });
  // }

  loadEmployees() {
    this.http.get(`${this.baseUrl}/users/getAll`).subscribe({
      next: (res: any) => {
        const users = res.data ?? res;

        this.employees = users.filter((user: any) => user.role === 'EMPLOYEE');
      },
    });
  }

  filterByEmployee() {
    if (!this.selectedEmployeeId) {
      this.filteredKpis = [...this.pendingKpis];
      return;
    }

    this.filteredKpis = this.pendingKpis.filter(
      (kpi: any) => Number(kpi.employeeId) === Number(this.selectedEmployeeId),
    );
  }

  approveKpi(kpi: any) {
    this.selectedKpiForApproval = kpi;
    this.showApproveModal = true;
  }

  closeApproveModal() {
    this.showApproveModal = false;
    this.selectedKpiForApproval = null;
  }

  confirmApproveKpi() {
    if (!this.selectedKpiForApproval) {
      return;
    }

    this.http
      .put(
        `${this.baseUrl}/templateKpi/approve-review?tempKpiId=${this.selectedKpiForApproval.id}&tempKraId=${this.selectedKpiForApproval.tempKraId}`,
        {},
      )
      .subscribe({
        next: (res: any) => {
          this.showMessage(
            res.message || 'KPI approved successfully',
            'success',
          );

          this.closeApproveModal();
          this.loadPendingKpis();
        },
        error: (err) => {
          console.error(err);

          this.showMessage(
            err.error?.message || 'Failed to approve KPI',
            'error',
          );

          this.closeApproveModal();
        },
      });
  }

  rejectKpi(kpi: any) {
    this.selectedKpiForReject = kpi;
    this.rejectComment = '';
    this.showRejectModal = true;
  }

  closeRejectModal() {
    this.showRejectModal = false;
    this.rejectComment = '';
    this.selectedKpiForReject = null;
  }

  confirmReject() {
    if (!this.rejectComment.trim()) {
      this.showMessage('Please enter rejection comment', 'error');
      return;
    }

    this.http
      .put(
        `${this.baseUrl}/templateKpi/reject-review?tempKpiId=${this.selectedKpiForReject.id}&comment=${encodeURIComponent(this.rejectComment)}`,
        {},
      )
      .subscribe({
        next: (res: any) => {
          this.showMessage(
            res.message || 'KPI rejected successfully',
            'success',
          );

          this.closeRejectModal();
          this.loadPendingKpis();
        },
        error: (err) => {
          console.error(err);

          this.showMessage(
            err.error?.message || 'Failed to reject KPI',
            'error',
          );
        },
      });
  }

  openApproveAllModal() {
    this.showApproveAllModal = true;
  }

  closeApproveAllModal() {
    this.showApproveAllModal = false;
  }

  confirmApproveAll() {
    this.http
      .post(`${this.baseUrl}/templateKpi/approve-all-review`, {})
      .subscribe({
        next: (res: any) => {
          this.showMessage(
            res.message || 'All KPIs approved successfully',
            'success',
          );

          this.closeApproveAllModal();
          this.loadPendingKpis();
        },
        error: (err) => {
          this.showMessage(
            err.error?.message || 'Failed to approve all KPIs',
            'error',
          );
        },
      });
  }

  openRejectAllModal() {
    this.rejectComment = '';
    this.showRejectAllModal = true;
  }

  closeRejectAllModal() {
    this.showRejectAllModal = false;
    this.rejectComment = '';
  }

  confirmRejectAll() {
    if (!this.rejectComment.trim()) {
      this.showMessage('Please enter rejection comment', 'error');
      return;
    }

    this.http
      .post(
        `${this.baseUrl}/templateKpi/reject-all-review?comment=${encodeURIComponent(this.rejectComment)}`,
        {},
      )
      .subscribe({
        next: (res: any) => {
          this.showMessage(
            res.message || 'All KPIs rejected successfully',
            'success',
          );

          this.closeRejectAllModal();
          this.loadPendingKpis();
        },
        error: (err) => {
          this.showMessage(
            err.error?.message || 'Failed to reject all KPIs',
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
