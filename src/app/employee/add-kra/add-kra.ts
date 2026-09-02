import { Component } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { KraService } from '../../services/kra.service';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-add-kra',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './add-kra.html',
  styleUrl: './add-kra.css',
})
export class AddKra {
  title = '';
  editingKra: any = null;
  savedKras: any[] = [];

  showCopyPanel = false;
  copyKras: any[] = [];
  openCopyKraIndex: number | null = null;
  templateKras: any[] = [];
  filteredTemplateKras: any[] = [];
  showDeleteModal = false;
  selectedKraForDelete: any = null;
  customEntryReason: string = '';
  message: string = '';
  isEscalationExpired = false;
  kraIssues: string[] = [];
  reasonIssues: string[] = [];
  mandatoryKras: any[] = [];

  isValidatingKra = false;
  isValidatingReason = false;
  messageType: 'success' | 'error' | '' = '';

  private baseUrl = 'http://localhost:8090/api/v1';

  constructor(
    private kraService: KraService,
    private router: Router,
    private http: HttpClient,
  ) {}

  ngOnInit() {
    const editData = localStorage.getItem('editKra');

    if (editData) {
      const kra = JSON.parse(editData);

      if (this.isLockedStatus(kra.status)) {
        this.showMessage(
          'Approved, Submitted or Locked KRAs cannot be edited',
          'error',
        );

        localStorage.removeItem('editKra');
      } else {
        this.editingKra = kra;
        this.title = kra.kraTitle;

        localStorage.removeItem('editKra');
      }
    }

    this.loadTemplateKras();
    this.loadSavedKras();
    this.checkElapsedDays();
  }

  save(form: NgForm) {
    if (form.invalid) {
      this.showMessage('Please fill all mandatory fields', 'error');

      Object.values(form.controls).forEach((control: any) => {
        control.control.markAsTouched();
      });

      return;
    }

    if (this.kraIssues.length > 0) {
      this.showMessage('Please fix the KRA Title validation errors.', 'error');
      return;
    }

    if (this.reasonIssues.length > 0) {
      this.showMessage('Please fix the Reason validation errors.', 'error');
      return;
    }

    if (this.isEscalationExpired) {
      return;
    }
    if (!this.title) return;

    if (this.editingKra) {
      const payload = {
        kraId: this.editingKra.kraId,
        kraTitle: this.title,
        customEntryReason: this.customEntryReason,
      };

      this.kraService.updateKra(payload).subscribe({
        next: () => {
          this.showMessage('KRA updated', 'success');
          this.router.navigate(['/dashboard/employee']);
        },
        error: (err) => {
          this.showMessage(err.error?.message || 'Error updating KRA', 'error');
        },
      });
    } else {
      this.kraService.createKra(this.title, this.customEntryReason).subscribe({
        next: () => {
          this.showMessage('KRA Created', 'success');
          this.router.navigate(['/dashboard/employee/add-kpi']);
          this.title = '';
          this.customEntryReason = '';
          this.filteredTemplateKras = [];
          this.loadSavedKras();
        },
        error: (err) => {
          this.showMessage(err.error?.message || 'Error creating KRA', 'error');
        },
      });
    }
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

          this.isEscalationExpired = Number(data.remainingDays) > 0;
        },
        error: (err) => {
          console.error(err);
        },
      });
  }

  loadTemplateKras() {
    this.http.get(`${this.baseUrl}/templateKra/all`).subscribe({
      next: (res: any) => {
        this.templateKras = res.data ?? [];
      },
      error: (err) => {
        console.error(err);
      },
    });
  }

  filterTemplateKras() {
    const keyword = this.title.trim().toLowerCase();

    if (!keyword) {
      this.filteredTemplateKras = [];
      return;
    }

    this.filteredTemplateKras = this.templateKras.filter(
      (kra: any) =>
        kra.isActive === true && kra.title?.toLowerCase().includes(keyword),
    );
  }

  loadSavedKras() {
    const year = Number(localStorage.getItem('year'));
    const cycle = Number(localStorage.getItem('cycle'));

    this.http
      .get(`${this.baseUrl}/kra/temp/list?year=${year}&cycle=${cycle}`)
      .subscribe({
        next: (res: any) => {
          this.savedKras = res.data ?? res ?? [];
        },
        error: (err) => {
          console.error('Failed to load saved KRAs', err);
          this.savedKras = [];
        },
      });
  }

  deleteKra(kra: any, event: Event) {
    event.stopPropagation();

    if (this.isEscalationExpired) {
      return;
    }

    if (this.isLockedStatus(kra.status)) {
      this.showMessage(
        'Approved, Submitted or Locked KRAs cannot be deleted',
        'error',
      );
      return;
    }

    this.selectedKraForDelete = kra;
    this.showDeleteModal = true;
  }

  closeDeleteModal() {
    this.showDeleteModal = false;
    this.selectedKraForDelete = null;
  }

  confirmDeleteKra() {
    if (!this.selectedKraForDelete) return;

    this.http
      .delete(
        `${this.baseUrl}/kra/temp/delete-temp?tempKraId=${this.selectedKraForDelete.id}`,
      )
      .subscribe({
        next: (res: any) => {
          this.showMessage(
            res.message || 'Temp KRA deleted successfully',
            'success',
          );

          this.closeDeleteModal();
          this.loadSavedKras();
        },
        error: (err) => {
          this.showMessage(
            err.error?.message || 'Failed to delete KRA',
            'error',
          );
        },
      });
  }

  isLockedStatus(status: string): boolean {
    return ['APPROVED', 'SUBMITTED', 'LOCKED'].includes(
      (status || '').toUpperCase(),
    );
  }

  selectTemplateKra(kra: any) {
    this.title = kra.title;
    this.filteredTemplateKras = [];
  }

  toggleCopyPanel() {
    if (this.isEscalationExpired) {
      return;
    }
    this.showCopyPanel = !this.showCopyPanel;

    if (this.showCopyPanel) {
      this.loadCopyKras();
    }
  }

  closeCopyPanel() {
    this.showCopyPanel = false;
  }

  toggleCopyKra(index: number) {
    this.openCopyKraIndex = this.openCopyKraIndex === index ? null : index;
  }

  copySelectedKpi(kra: any, kpi: any) {
    if (!kpi.selected) {
      return;
    }

    const payload = {
      evaluationYear: Number(localStorage.getItem('year')) || 2026,
      evaluationCycle: Number(localStorage.getItem('cycle')) || 1,
      tempKraId: kra.id,
      kpis: [
        {
          kpi: kpi.kpi,
          weightage: kpi.weightage,
        },
      ],
    };

    console.log('KPI COPY PAYLOAD:', payload);

    this.http
      .post(`${this.baseUrl}/kpi/temp/copy-to-KpiTemp`, payload)
      .subscribe({
        next: (res: any) => {
          this.showMessage(
            res.message || 'Temp KPI saved successfully',
            'success',
          );
        },
        error: (err) => {
          console.error(err);
          this.showMessage(err.error?.message || 'Failed to copy KPI', 'error');
        },
      });
  }

  loadCopyKras() {
    // First get all mandatory KRAs
    this.http.get<any[]>(`${this.baseUrl}/mandatory-kra`).subscribe({
      next: (mandatoryResponse: any[]) => {
        this.mandatoryKras = mandatoryResponse ?? [];

        console.log('MANDATORY KRAS:', this.mandatoryKras);

        // Now get all KRAs available for copying
        this.http.get(`${this.baseUrl}/kra/temp/Kra-with-kpi`).subscribe({
          next: (res: any) => {
            const allCopyKras = res.data ?? [];

            console.log('ALL COPY KRAS:', allCopyKras);

            // Create a Set containing mandatory KRA titles
            const mandatoryTitles = new Set(
              this.mandatoryKras
                .map((kra: any) => {
                  return kra.kraTitle ?? kra.title ?? kra.name;
                })
                .filter((title: any) => title)
                .map((title: string) => title.trim().toLowerCase()),
            );

            console.log('MANDATORY KRA TITLES:', mandatoryTitles);

            // Remove mandatory KRAs
            this.copyKras = allCopyKras.filter((kra: any) => {
              const copyKraTitle = (kra.kraTitle ?? kra.title ?? kra.name ?? '')
                .trim()
                .toLowerCase();

              return !mandatoryTitles.has(copyKraTitle);
            });

            console.log('NON-MANDATORY COPY KRAS:', this.copyKras);
          },

          error: (err) => {
            console.error('Failed to load copy KRAs', err);

            this.copyKras = [];

            this.showMessage('Failed to load KRAs', 'error');
          },
        });
      },

      error: (err) => {
        console.error('Failed to load mandatory KRAs', err);

        this.mandatoryKras = [];

        this.copyKras = [];

        this.showMessage('Failed to load mandatory KRAs', 'error');
      },
    });
  }

  copySelectedKras() {
    if (this.isEscalationExpired) {
      return;
    }
    const selectedKras = this.copyKras.filter((kra: any) => kra.selected);
    console.log('selected kras:', selectedKras);

    if (!selectedKras.length) {
      this.showMessage('Please select at least one KRA', 'error');
      return;
    }

    const payload = {
      evaluationYear: Number(localStorage.getItem('year')) || 2026,
      evaluationCycle: Number(localStorage.getItem('cycle')) || 1,

      kras: selectedKras.map((kra: any) => ({
        kraTitle: kra.kraTitle || kra.title,

        kpis: (kra.kpis || []).map((kpi: any) => ({
          kpi: kpi.kpi,
          weightage: kpi.weightage,
        })),
      })),
    };

    console.log(' copy kpi payload:', payload);

    this.http.post(`${this.baseUrl}/kra/temp/copy-to-temp`, payload).subscribe({
      next: (res: any) => {
        this.showMessage(
          res.message || 'Temp KRA and KPI saved successfully',
          'success',
        );

        this.closeCopyPanel();

        this.router.navigate(['/dashboard/employee/add-kpi']);
      },
      error: (err) => {
        console.error(err);
        this.showMessage(err.error?.message || 'Failed to copy KRAs', 'error');
      },
    });
  }

  copySelectedKpis() {
    if (this.isEscalationExpired) {
      return;
    }
    const selectedKras = this.copyKras.filter((kra: any) => kra.selected);

    for (let i: number = 0; i < selectedKras.length; i++) {
      const selectedKpis: any[] = [];
      const kra = selectedKras[i];

      (kra.kpis || []).forEach((kpi: any) => {
        if (kpi.selected) {
          selectedKpis.push({
            kpi: kpi.kpi,
            weightage: kpi.weightage,
          });
        }
      });

      if (!selectedKpis.length) {
        this.showMessage('Please select at least one KPI', 'error');
        return;
      }

      const payload = {
        evaluationYear: Number(localStorage.getItem('year')) || 2026,
        evaluationCycle: Number(localStorage.getItem('cycle')) || 1,
        tempKraTitle: selectedKras[i]?.kraTitle,
        kpis: selectedKpis,
      };

      this.http
        .post(`${this.baseUrl}/kpi/temp/copy-to-KpiTemp`, payload)
        .subscribe({
          next: (res: any) => {
            this.showMessage(
              res.message || 'Selected KPIs copied successfully',
              'success',
            );
            this.closeCopyPanel();
          },
          error: (err) => {
            console.error(err);
            this.showMessage(
              err.error?.message || 'Failed to copy KPIs',
              'error',
            );
          },
        });
    }
  }

  hasSelectedKras(): boolean {
    return this.copyKras.some((kra: any) => kra.selected);
  }

  hasSelectedKpis(): boolean {
    return this.copyKras.some((kra: any) =>
      (kra.kpis || []).some((kpi: any) => kpi.selected),
    );
  }

  // validateKraTitle() {
  //   if (!this.title?.trim()) {
  //     this.kraIssues = [];
  //     return;
  //   }

  //   this.isValidatingKra = true;

  //   this.http
  //     .post<any>(`http://localhost:8090/api/text-validation/validate`, {
  //       text: this.title,
  //       type: 'KRA',
  //     })
  //     .subscribe({
  //       next: (res) => {
  //         this.kraIssues = res.issues || [];
  //         this.isValidatingKra = false;
  //       },

  //       error: () => {
  //         this.isValidatingKra = false;
  //       },
  //     });
  // }

  validateReason() {
    if (!this.customEntryReason?.trim()) {
      this.reasonIssues = [];
      return;
    }

    this.isValidatingReason = true;

    this.http
      .post<any>(`http://localhost:8090/api/text-validation/validate`, {
        text: this.customEntryReason,
        type: 'COMMENT',
      })
      .subscribe({
        next: (res) => {
          this.reasonIssues = res.issues || [];
          this.isValidatingReason = false;
        },

        error: () => {
          this.isValidatingReason = false;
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
