import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { KraService } from '../../services/kra.service';
import { KpiService } from '../../services/kpi.service';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-add-kpi',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './add-kpi.html',
  styleUrl: './add-kpi.css',
})
export class AddKpi {
  kras: any[] = [];

  showModal = false;
  selectedKra: any = null;
  editingKpi: any = null;
  showDeleteModal = false;
  selectedKpiForDelete: any = null;
  selectedTemplateKpi = false;
  message: string = '';
  isEscalationExpired = false;
  messageType: 'success' | 'error' | '' = '';

  kpiDescription = '';
  kpiWeightage: number | null = null;
  customEntryReason: string = '';
  isMandatoryKpi = false;

  kpiIssues: string[] = [];
  reasonIssues: string[] = [];

  isValidatingKpi = false;
  isValidatingReason = false;

  openKraId: number | null = null;

  private baseUrl = 'http://localhost:8090/api/v1';

  templateKras: any[] = [];
  templateKpis: any[] = [];
  filteredTemplateKpis: any[] = [];

  constructor(
    private kraService: KraService,
    private kpiService: KpiService,
    private http: HttpClient,
  ) {}

  ngOnInit() {
    const editData = localStorage.getItem('editKpi');

    if (editData) {
      const kpi = JSON.parse(editData);

      if (this.isLockedStatus(kpi.status)) {
        this.showMessage(
          'Approved, Submitted or Locked KPIs cannot be edited',
          'error',
        );

        localStorage.removeItem('editKpi');
        return;
      }

      this.editingKpi = kpi;

      this.kpiDescription = this.editingKpi.kpi;
      this.kpiWeightage = this.editingKpi.weightage;
      this.customEntryReason = this.editingKpi.customEntryReason || '';
      this.isMandatoryKpi = !!this.editingKpi.mandatory;

      this.showModal = true;

      this.selectedKra = {
        id: this.editingKpi.tempKraId,
        kraTitle: this.editingKpi.kraTitle,
      };

      localStorage.removeItem('editKpi');
    }

    this.loadTemplates();
    this.loadKras();
    this.checkElapsedDays();
  }

  loadTemplates() {
    this.http.get(`${this.baseUrl}/templateKra/all`).subscribe({
      next: (templateKraRes: any) => {
        this.templateKras = templateKraRes.data ?? [];

        this.http.get(`${this.baseUrl}/templateKpi/all`).subscribe({
          next: (templateKpiRes: any) => {
            this.templateKpis = templateKpiRes.data ?? [];
          },
          error: (err) => {
            console.error('Failed to load template KPIs', err);
          },
        });
      },
      error: (err) => {
        console.error('Failed to load template KRAs', err);
      },
    });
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

  loadKras() {
    const year = Number(localStorage.getItem('year'));
    const cycle = Number(localStorage.getItem('cycle'));

    this.kraService.getKras(year, cycle, false).subscribe({
      next: (res: any) => {
        const data = res.data ?? res;

        this.kras = data.map((kra: any) => ({
          ...kra,
          kpis: [],
        }));

        this.kras.forEach((kra: any) => {
          this.kraService.getKpiByEmp(kra.id).subscribe({
            next: (kpiRes: any) => {
              kra.kpis = kpiRes.data ?? kpiRes ?? [];
            },
            error: () => {
              kra.kpis = [];
            },
          });
        });
      },
      error: () => {
        this.kras = [];
      },
    });
  }

  onKpiInput() {
    console.log('typing....');

    this.selectedTemplateKpi = false;
    this.filterTemplateKpis();
  }

  test() {
    console.log('INPUT EVENT');
  }

  openModal(kra: any) {
    if (this.isEscalationExpired) {
      return;
    }

    this.selectedKra = kra;
    this.showModal = true;

    this.kpiDescription = '';
    this.kpiWeightage = null;
    this.customEntryReason = '';
    this.isMandatoryKpi = false;
    this.selectedTemplateKpi = false;
    this.filteredTemplateKpis = [];
  }

  closeModal() {
    this.showModal = false;
    this.kpiDescription = '';
    this.kpiWeightage = null;
    this.customEntryReason = '';
    this.isMandatoryKpi = false;
    this.filteredTemplateKpis = [];
    this.kpiIssues = [];
    this.reasonIssues = [];
  }

  filterTemplateKpis() {
    if (!this.kpiDescription.trim()) {
      this.filteredTemplateKpis = [];
      return;
    }

    // console.log('Selected KRA:', this.selectedKra);
    // console.log('Template KRAs:', this.templateKras);

    // const selectedTitle =
    //   this.selectedKra?.kraTitle || this.selectedKra?.title || '';

    // console.log('Searchinf for:', selectedTitle);

    // const matchedTemplateKra = this.templateKras.find(
    //   (tk: any) =>
    //     tk.title?.trim().toLowerCase() === selectedTitle.trim().toLowerCase(),
    // );

    // console.log('matched template kra:', matchedTemplateKra);

    // if (!matchedTemplateKra) {
    //   this.filteredTemplateKpis = [];
    //   return;
    // }

    const keyword = this.kpiDescription.trim().toLowerCase();

    this.filteredTemplateKpis = this.templateKpis.filter(
      (kpi: any) =>
        kpi.isActive === true && kpi.kpi?.toLowerCase().includes(keyword),
    );

    console.log(this.filteredTemplateKpis);
  }

  // validateKpi() {
  //   if (!this.kpiDescription?.trim()) {
  //     this.kpiIssues = [];
  //     return;
  //   }

  //   this.isValidatingKpi = true;

  //   this.http
  //     .post<any>(`http://localhost:8090/api/text-validation/validate`, {
  //       text: this.kpiDescription,
  //       type: 'KPI',
  //     })
  //     .subscribe({
  //       next: (res) => {
  //         this.kpiIssues = res.issues || [];
  //         this.isValidatingKpi = false;
  //       },

  //       error: () => {
  //         this.isValidatingKpi = false;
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

  getOverallKraTotal() {
    return this.kras.reduce((total: number, kra: any) => {
      return total + Number(this.getKraTotalWeight(kra) || 0);
    }, 0);
  }

  getKraTotalWeight(kra: any): number {
    if (!kra.kpis) return 0;

    return kra.kpis.reduce(
      (sum: number, k: any) => sum + (k.weightage || 0),
      0,
    );
  }

  selectTemplateKpi(kpi: any) {
    console.log('SELECTED KPI', kpi);
    this.kpiDescription = kpi.kpi;
    this.kpiWeightage = kpi.weightage;
    this.isMandatoryKpi = !!kpi.mandatory;
    this.selectedTemplateKpi = true;
    this.filteredTemplateKpis = [];
  }

  resetTemplateSelection() {
    this.selectedTemplateKpi = false;
  }

  deleteKpi(kpi: any, event: Event) {
    event.stopPropagation();

    if (this.isEscalationExpired) {
      return;
    }

    if (this.isLockedStatus(kpi.status)) {
      this.showMessage(
        'Approved, Submitted or Locked KPIs cannot be deleted',
        'error',
      );
      return;
    }

    this.selectedKpiForDelete = kpi;
    this.showDeleteModal = true;
  }

  closeDeleteModal() {
    this.showDeleteModal = false;
    this.selectedKpiForDelete = null;
  }

  confirmDeleteKpi() {
    if (this.isEscalationExpired) {
      return;
    }
    if (!this.selectedKpiForDelete) return;

    const kpiId =
      this.selectedKpiForDelete.kpiId || this.selectedKpiForDelete.id;

    this.http
      .delete(`${this.baseUrl}/kpi/temp/delete-tempKpi?kpiId=${kpiId}`)
      .subscribe({
        next: (res: any) => {
          this.showMessage(
            res.message || 'Temp KPI deleted successfully',
            'success',
          );

          this.closeDeleteModal();
          this.loadKras();
        },
        error: (err) => {
          console.error(err);

          this.showMessage(
            err.error?.message || 'Failed to delete KPI',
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

  saveKpi(form: NgForm) {
    if (form.invalid) {
      this.showMessage('Please fill all mandatory fields', 'error');

      Object.values(form.controls).forEach((control: any) => {
        control.control.markAsTouched();
      });

      return;
    }

    if (this.kpiIssues.length > 0) {
      this.showMessage(
        'Please fix the KPI Description validation errors.',
        'error',
      );
      return;
    }

    if (!this.isMandatoryKpi && this.reasonIssues.length > 0) {
      this.showMessage('Please fix the Reason validation errors.', 'error');
      return;
    }
    if (this.isEscalationExpired) {
      return;
    }
    if (!this.kpiDescription || !this.kpiWeightage) return;

    if (this.editingKpi) {
      const payload = {
        kpiId: this.editingKpi.kpiId || this.editingKpi.id,
        kpi: this.kpiDescription,
        weightage: this.kpiWeightage,
        customEntryReason: this.isMandatoryKpi ? null : this.customEntryReason,
      };

      this.kpiService.updateKpi(payload).subscribe({
        next: () => {
          this.showMessage('KPI updated', 'success');

          this.closeModal();
          this.editingKpi = null;
          this.loadKras();
        },
        error: (err) => {
          this.showMessage(err.error?.message || 'Error updating KPI', 'error');
        },
      });
    } else {
      const payload = {
        tempKraId: this.selectedKra.id,
        kpi: this.kpiDescription,
        weightage: this.kpiWeightage,
        customEntryReason: this.isMandatoryKpi ? null : this.customEntryReason,
      };

      this.kpiService.createKpi(payload).subscribe({
        next: () => {
          this.showMessage('KPI added successfully', 'success');
          this.closeModal();
          this.loadKras();
        },
        error: (err) => {
          this.showMessage(err.error?.message || 'Error adding KPI', 'error');
        },
      });
    }
  }

  toggleKra(kraId: number) {
    this.openKraId = this.openKraId === kraId ? null : kraId;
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
