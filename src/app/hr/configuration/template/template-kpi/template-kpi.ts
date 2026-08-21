import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';

@Component({
  selector: 'app-template-kpi',
  imports: [CommonModule, FormsModule],
  templateUrl: './template-kpi.html',
  styleUrl: './template-kpi.css',
})
export class TemplateKpi {
  private baseUrl = 'http://localhost:8090/api/v1';

  templateKras: any[] = [];
  templateKpis: any[] = [];

  openKraId: number | null = null;
  isActive = true;
  editingKpi: any = null;
  showModal = false;
  selectedKra: any = null;
  message: string = '';
  messageType: 'success' | 'error' | '' = '';

  kpiName = '';
  description = '';
  weightage: number | null = null;

  loading = false;

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.loadTemplateKras();
    this.loadTemplateKpis();
  }

  loadTemplateKras() {
    this.http.get(`${this.baseUrl}/templateKra/all`).subscribe({
      next: (res: any) => {
        this.templateKras = res.data ?? [];
      },
      error: (err) => {
        console.error(err);
        this.showMessage('Failed to load template KRAs', 'error');
      },
    });
  }

  loadTemplateKpis() {
    this.loading = true;

    this.http.get(`${this.baseUrl}/templateKpi/all`).subscribe({
      next: (res: any) => {
        this.templateKpis = res.data ?? [];
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
        this.showMessage('Failed to load template KPIs', 'error');
      },
    });
  }

  openEditModal(kpi: any, kra: any) {
    this.selectedKra = kra;
    this.editingKpi = kpi;

    this.kpiName = kpi.kpi;
    this.description = kpi.description;
    this.weightage = kpi.weightage;
    this.isActive = kpi.isActive;

    this.showModal = true;
  }

  toggleKra(kraId: number) {
    this.openKraId = this.openKraId === kraId ? null : kraId;
  }

  getKpisForKra(kraId: number) {
    return this.templateKpis.filter((kpi: any) => kpi.templateKraId === kraId);
  }

  openModal(kra: any) {
    this.selectedKra = kra;
    this.showModal = true;

    this.kpiName = '';
    this.description = '';
    this.weightage = null;
  }

  closeModal() {
    this.showModal = false;

    this.selectedKra = null;
    this.editingKpi = null;

    this.kpiName = '';
    this.description = '';
    this.weightage = null;
    this.isActive = true;
  }

  saveKpi(form: NgForm) {
    if (form.invalid) {
      Object.values(form.controls).forEach((control: any) =>
        control.control.markAsTouched(),
      );

      this.showMessage('Please fill all mandatory fields', 'error');
      return;
    }
    if (!this.kpiName.trim()) {
      this.showMessage('Please enter KPI name', 'error');
      return;
    }

    const payload = {
      templateKraId: this.selectedKra.id,
      kpi: this.kpiName,
      description: this.description || null,
      weightage: this.weightage || null,
      isActive: this.isActive,
    };

    this.http.post(`${this.baseUrl}/templateKpi/save`, payload).subscribe({
      next: (res: any) => {
        this.showMessage(
          res.message || 'Template KPI saved successfully',
          'success',
        );

        this.closeModal();
        this.loadTemplateKpis();
      },
      error: (err) => {
        console.error(err);
        this.showMessage(err.error?.message || 'Failed to save KPI', 'error');
      },
    });
  }

  updateKpi(form:NgForm) {
    if (form.invalid) {

    Object.values(form.controls).forEach((control: any) =>
      control.control.markAsTouched()
    );

    this.showMessage('Please fill all mandatory fields', 'error');
    return;
  }
    const payload = {
      templateKraId: this.selectedKra.id,
      kpi: this.kpiName,
      description: this.description,
      weightage: this.weightage,
      isActive: this.isActive,
    };

    this.http
      .put(
        `${this.baseUrl}/templateKpi/update?id=${this.editingKpi.id}`,
        payload,
      )
      .subscribe({
        next: (res: any) => {
          this.showMessage(
            res.message || 'Template KPI updated successfully',
            'success',
          );

          this.closeModal();
          this.loadTemplateKpis();
        },
        error: (err) => {
          console.error(err);
          this.showMessage(
            err.error?.message || 'Failed to update KPI',
            'error',
          );
        },
      });
  }

  toggleKpiActive(kpi: any) {
    const payload = {
      templateKraId: kpi.templateKraId,
      kpi: kpi.kpi,
      description: kpi.description,
      weightage: kpi.weightage,
      isActive: !kpi.isActive,
    };

    this.http
      .put(`${this.baseUrl}/templateKpi/update?id=${kpi.id}`, payload)
      .subscribe({
        next: () => {
          kpi.isActive = !kpi.isActive;
        },
        error: (err) => {
          this.showMessage(
            err.error?.message || 'Failed to update KPI status',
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
