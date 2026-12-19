import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';

@Component({
  selector: 'app-cycle-config',
  imports: [CommonModule, FormsModule],
  templateUrl: './cycle-config.html',
  styleUrl: './cycle-config.css',
})
export class CycleConfig {
  private baseUrl = 'http://localhost:8090/api/v1/cycles/configurations';
  message: string = '';
  messageType: 'success' | 'error' | '' = '';
  configurations: any[] = [];
  showDeleteModal = false;
  deleteYear: number | null = null;

  isEditMode = false;
  selectedEvaluationYear: number | null = null;

  years: { value: number; label: string }[] = [];

  showModal = false;

  config = {
    evaluationYear: null as number | null,
    totalCycles: null as number | null,
  };

  constructor(private http: HttpClient) {}

  ngOnInit() {
    const currentYear = new Date().getFullYear();

    for (let i = 0; i < 10; i++) {
      const year = currentYear + i;

      this.years.push({
        value: year,
        label: `${year}-${year + 1}`,
      });
    }

    this.loadConfigurations();
  }

  openSaveModal(form: NgForm) {
    if (!this.config.evaluationYear) {
      this.showMessage('Please select year', 'error');
      return;
    }

    if (form.invalid) {
      Object.values(form.controls).forEach((control: any) =>
        control.control.markAsTouched(),
      );

      this.showMessage('Please fill all mandatory fields', 'error');
      return;
    }

    if (!this.config.totalCycles) {
      this.showMessage('Please enter number of cycles', 'error');
      return;
    }

    if (this.config.totalCycles < 1 || this.config.totalCycles > 12) {
      return;
    }

    this.showModal = true;
  }

  loadConfigurations() {
    this.http.get(this.baseUrl).subscribe({
      next: (res: any) => {
        this.configurations = res.data ?? [];
        console.log(this.configurations[0].totalCycles);
      },
      error: (err) => {
        console.error(err);
        this.showMessage('Failed to load configurations', 'error');
      },
    });
  }

  saveConfiguration() {
    const request = this.isEditMode
      ? this.http.put(
          `${this.baseUrl}?evaluationYear=${this.selectedEvaluationYear}`,
          {
            totalCycles: this.config.totalCycles,
          },
        )
      : this.http.post(this.baseUrl, this.config);

    request.subscribe({
      next: () => {
        this.showMessage(
          this.isEditMode
            ? 'Configuration updated successfully'
            : 'Configuration saved successfully',
          'success',
        );

        this.showModal = false;

        this.resetForm();

        this.loadConfigurations();
      },
      error: (err) => {
        this.showMessage(err.error?.message || 'Operation failed', 'error');
      },
    });
  }

  editConfiguration(item: any) {
    this.isEditMode = true;

    this.selectedEvaluationYear = item.evaluationYear;

    this.config = {
      evaluationYear: item.evaluationYear,
      totalCycles: item.totalCycles,
    };
  }

  openDeleteModal(evaluationYear: number) {
    this.deleteYear = evaluationYear;
    this.showDeleteModal = true;
  }

  closeDeleteModal() {
    this.showDeleteModal = false;
    this.deleteYear = null;
  }

  confirmDeleteConfiguration() {
    if (!this.deleteYear) {
      return;
    }

    this.http
      .delete(`${this.baseUrl}?evaluationYear=${this.deleteYear}`)
      .subscribe({
        next: () => {
          this.showMessage('Configuration deleted successfully', 'success');

          this.loadConfigurations();

          if (this.selectedEvaluationYear === this.deleteYear) {
            this.resetForm();
          }

          this.closeDeleteModal();
        },
        error: (err) => {
          this.showMessage(err.error?.message || 'Delete failed', 'error');

          this.closeDeleteModal();
        },
      });
  }

  resetForm() {
    this.config = {
      evaluationYear: null,
      totalCycles: null,
    };

    this.isEditMode = false;
    this.selectedEvaluationYear = null;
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
