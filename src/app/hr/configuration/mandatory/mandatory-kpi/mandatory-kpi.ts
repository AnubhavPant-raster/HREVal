import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-mandatory-kpi',
  imports: [CommonModule, FormsModule],
  templateUrl: './mandatory-kpi.html',
  styleUrl: './mandatory-kpi.css',
})
export class MandatoryKpi {
  mandatoryKras: any[] = [];
  mandatoryKpis: any[] = [];
  showDeleteModal = false;
  selectedKpiForDelete: any = null;
  message: string = '';
  messageType: 'success' | 'error' | '' = '';

  openKraId: number | null = null;

  showModal = false;
  selectedKra: any = null;
  editingKpi: any = null;

  title = '';
  weightage: number | null = null;
  isActive = true;

  loading = false;

  private baseUrl = 'http://localhost:8090/api/v1';

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.loadMandatoryKras();
  }

  loadMandatoryKras() {
    this.loading = true;

    this.http.get(`${this.baseUrl}/mandatory-kra`).subscribe({
      next: (res: any) => {
        this.mandatoryKras = res ?? [];
        this.loading = false;

        this.mandatoryKras.forEach((kra: any) => {
          this.loadKpisByKra(kra.id);
        });
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
      },
    });
  }

  loadKpisByKra(kraId: number) {
    this.http
      .get(`${this.baseUrl}/mandatory-kpi/by-kra?kraId=${kraId}`)
      .subscribe({
        next: (res: any) => {
          this.mandatoryKpis = [
            ...this.mandatoryKpis.filter((k: any) => k.kraId !== kraId),
            ...(res ?? []),
          ];
        },
        error: (err) => {
          console.error(err);
        },
      });
  }

  getKpisForKra(kraId: number) {
    return this.mandatoryKpis.filter((kpi: any) => kpi.kraId === kraId);
  }

  toggleKra(kraId: number) {
    this.openKraId = this.openKraId === kraId ? null : kraId;
  }

  openModal(kra: any) {
    this.selectedKra = kra;
    this.showModal = true;

    this.editingKpi = null;
    this.title = '';
    this.weightage = null;
    this.isActive = true;
  }

  closeModal() {
    this.showModal = false;
    this.selectedKra = null;
    this.editingKpi = null;
    this.title = '';
    this.weightage = null;
    this.isActive = true;
  }

  saveKpi() {
    if (!this.title || !this.weightage) {
      this.showMessage('Please fill all fields', 'error');
      return;
    }

    const payload = {
      kraId: this.selectedKra.id,
      title: this.title,
      weightage: this.weightage,
      isActive: this.isActive,
    };

    if (this.editingKpi) {
      this.http
        .put(
          `${this.baseUrl}/mandatory-kpi/update/${this.editingKpi.id}`,
          payload,
        )
        .subscribe({
          next: () => {
            this.showMessage('Mandatory KPI updated', 'success');
            this.loadKpisByKra(this.selectedKra.id);
            this.closeModal();
          },
          error: (err) => {
            this.showMessage(err.error?.message || 'Update failed', 'error');
          },
        });
    } else {
      this.http.post(`${this.baseUrl}/mandatory-kpi/save`, payload).subscribe({
        next: () => {
          this.showMessage('Mandatory KPI added', 'success');
          this.loadKpisByKra(this.selectedKra.id);
          this.closeModal();
        },
        error: (err) => {
          this.showMessage(err.error?.message || 'Save failed', 'error');
        },
      });
    }
  }

  editKpi(kpi: any, kra: any, event: Event) {
    event.stopPropagation();

    this.selectedKra = kra;
    this.editingKpi = kpi;
    this.title = kpi.title;
    this.weightage = kpi.weightage;
    this.isActive = kpi.isActive;
    this.showModal = true;
  }

  deleteKpi(kpi: any, event: Event) {
    event.stopPropagation();

    this.selectedKpiForDelete = kpi;
    this.showDeleteModal = true;
  }

  toggleActive(kpi: any) {
    const payload = {
      kraId: kpi.kraId,
      title: kpi.title,
      weightage: kpi.weightage,
      isActive: !kpi.isActive,
    };

    this.http
      .put(`${this.baseUrl}/mandatory-kpi/update/${kpi.id}`, payload)
      .subscribe({
        next: () => {
          kpi.isActive = !kpi.isActive;
        },
        error: (err) => {
          this.showMessage(
            err.error?.message || 'Status update failed',
            'error',
          );
        },
      });
  }

  openDeleteModal(kpi: any) {
    this.selectedKpiForDelete = kpi;
    this.showDeleteModal = true;
  }

  closeDeleteModal() {
    this.showDeleteModal = false;
    this.selectedKpiForDelete = null;
  }

  confirmDeleteKpi() {
    if (!this.selectedKpiForDelete) {
      return;
    }

    this.http
      .delete(
        `${this.baseUrl}/mandatory-kpi/delete/${this.selectedKpiForDelete.id}`,
      )
      .subscribe({
        next: () => {
          this.showMessage('Mandatory KPI deleted', 'success');

          this.loadKpisByKra(this.selectedKpiForDelete.kraId);

          this.closeDeleteModal();
        },
        error: (err) => {
          this.showMessage(err.error?.message || 'Delete failed', 'error');

          this.closeDeleteModal();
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
