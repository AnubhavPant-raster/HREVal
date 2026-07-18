import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-approve-kra',
  imports: [CommonModule, FormsModule],
  templateUrl: './approve-kra.html',
  styleUrl: './approve-kra.css',
})
export class ApproveKra {
  pendingKras: any[] = [];
  loading = false;
  openKraId: number | null = null;
  employees: any[] = [];
  selectedEmployeeId: number | null = null;
  filteredKras: any[] = [];
  showApproveModal = false;
  selectedKraForApproval: any = null;
  showRejectModal = false;
  showApproveAllModal = false;
  showRejectAllModal = false;
  rejectComment = '';
  selectedKraForReject: any = null;
  message: string = '';
  messageType: 'success' | 'error' | '' = '';

  private baseUrl = 'http://localhost:8090/api/v1';

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.loadEmployees();
    this.loadPendingKras();
  }

  loadPendingKras() {
    this.loading = true;

    this.http.get(`${this.baseUrl}/templateKra/pending-review`).subscribe({
      next: (kraRes: any) => {
        const kras = kraRes.data ?? [];

        this.http.get(`${this.baseUrl}/templateKpi/pending-review`).subscribe({
          next: (kpiRes: any) => {
            const kpis = kpiRes.data ?? [];

            this.pendingKras = kras.map((kra: any) => ({
              ...kra,
              kpis: kpis.filter((kpi: any) => kpi.tempKraId === kra.id),
              totalWeightage: kpis
                .filter((kpi: any) => kpi.tempKraId === kra.id)
                .reduce(
                  (sum: number, kpi: any) => sum + Number(kpi.weightage || 0),
                  0,
                ),
            }));

            this.filterByEmployee();
            this.loading = false;
          },
          error: () => {
            this.pendingKras = kras.map((kra: any) => ({
              ...kra,
              kpis: [],
            }));

            this.filterByEmployee();
            this.loading = false;
          },
        });
      },
      error: () => {
        this.pendingKras = [];
        this.filteredKras = [];
        this.loading = false;
      },
    });
  }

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
      this.filteredKras = [...this.pendingKras];
      return;
    }

    this.filteredKras = this.pendingKras.filter(
      (kra) => Number(kra.employeeId) === Number(this.selectedEmployeeId),
    );
  }

  toggleKra(kraId: number) {
    this.openKraId = this.openKraId === kraId ? null : kraId;
  }

  approveKra(kra: any) {
    this.selectedKraForApproval = kra;
    this.showApproveModal = true;
  }

  closeApproveModal() {
    this.showApproveModal = false;
    this.selectedKraForApproval = null;
  }

  confirmApproveKra() {
    if (!this.selectedKraForApproval) {
      return;
    }

    this.http
      .put(
        `${this.baseUrl}/templateKra/approve-review?tempKraId=${this.selectedKraForApproval.id}`,
        {},
      )
      .subscribe({
        next: (res: any) => {
          this.showMessage(
            res.message || 'KRA approved successfully',
            'success',
          );

          this.closeApproveModal();
          this.loadPendingKras();
        },
        error: (err) => {
          console.error(err);

          this.showMessage(
            err.error?.message || 'Failed to approve KRA',
            'error',
          );

          this.closeApproveModal();
        },
      });
  }

  rejectKra(kra: any) {
    this.selectedKraForReject = kra;
    this.rejectComment = '';
    this.showRejectModal = true;
  }

  closeRejectModal() {
    this.showRejectModal = false;
    this.rejectComment = '';
    this.selectedKraForReject = null;
  }

  confirmReject() {
    if (!this.rejectComment.trim()) {
      this.showMessage('Please enter rejection comment', 'error');
      return;
    }

    this.http
      .put(
        `${this.baseUrl}/templateKra/reject-review?tempKraId=${this.selectedKraForReject.id}&comment=${encodeURIComponent(this.rejectComment)}`,
        {},
      )
      .subscribe({
        next: (res: any) => {
          this.showMessage(
            res.message || 'KRA rejected successfully',
            'success',
          );

          this.closeRejectModal();
          this.loadPendingKras();
        },
        error: (err) => {
          console.error(err);

          this.showMessage(
            err.error?.message || 'Failed to reject KRA',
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
      .post(`${this.baseUrl}/templateKra/approve-all-review`, {})
      .subscribe({
        next: (res: any) => {
          this.showMessage(
            res.message || 'All KRAs approved successfully',
            'success',
          );

          this.closeApproveAllModal();
          this.loadPendingKras();
        },
        error: (err) => {
          this.showMessage(
            err.error?.message || 'Failed to approve all KRAs',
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
        `${this.baseUrl}/templateKra/reject-all-review?comment=${encodeURIComponent(this.rejectComment)}`,
        {},
      )
      .subscribe({
        next: (res: any) => {
          this.showMessage(
            res.message || 'All KRAs rejected successfully',
            'success',
          );

          this.closeRejectAllModal();
          this.loadPendingKras();
        },
        error: (err) => {
          this.showMessage(
            err.error?.message || 'Failed to reject all KRAs',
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
