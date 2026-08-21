import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';

@Component({
  selector: 'app-create-cycle',
  imports: [CommonModule, FormsModule],
  templateUrl: './create-cycle.html',
  styleUrl: './create-cycle.css',
})
export class CreateCycle {
  cycles: any[] = [];
  cycleConfigurations: any[] = [];
  activeCycle: any = null;

  isEditMode = false;
  selectedCycleId: number | null = null;
  showDeleteModal = false;

  message: string = '';
  messageType: 'success' | 'error' | '' = '';

  cycleOptions: number[] = [];

  form = {
    cycleYear: null as number | null,
    quarter: null as number | null,
    startDate: '',
    endDate: '',
    isActive: true,
    isLocked: false,
  };

  private baseUrl = 'http://localhost:8090/api/v1';

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.loadCycleConfigurations();
    this.loadCycles();
    this.loadActiveCycle();
  }

  loadActiveCycle() {
    this.http.get(`${this.baseUrl}/cycles/active-cycle`).subscribe({
      next: (res: any) => {
        this.activeCycle = res.data ?? null;

        console.log('Active Cycle:', this.activeCycle);
      },
      error: (err) => {
        console.error(err);
        this.activeCycle = null;
      },
    });
  }

  loadCycles() {
    const year = localStorage.getItem('year');
    this.http
      .get(`${this.baseUrl}/cycles/getAssessmentCyclesByYear?cycleYear=${year}`)
      .subscribe({
        next: (res: any) => {
          this.cycles = res.data ?? res;
        },
        error: (err) => {
          console.error(err);
        },
      });
  }

  loadCycleConfigurations() {
    this.http.get(`${this.baseUrl}/cycles/configurations`).subscribe({
      next: (res: any) => {
        this.cycleConfigurations = res.data ?? res;
      },
      error: (err) => {
        console.error(err);
      },
    });
  }

  editCycle(cycle: any) {
    this.isEditMode = true;

    console.log('edit', cycle);

    this.form = {
      cycleYear: cycle.cycleYear,
      quarter: cycle.quarter,
      startDate: cycle.startDate,
      endDate: cycle.endDate,
      isActive: cycle.isActive,
      isLocked: cycle.isLocked,
    };

    const config = this.cycleConfigurations.find(
      (c: any) => c.evaluationYear === cycle.cycleYear,
    );

    this.cycleOptions = [];

    if (config) {
      for (let i = 1; i <= config.totalCycles; i++) {
        this.cycleOptions.push(i);
      }
    }
  }

  onYearChange() {
    this.form.quarter = null;
    this.form.startDate = '';
    this.form.endDate = '';

    this.cycleOptions = [];

    const config = this.cycleConfigurations.find(
      (c: any) => c.evaluationYear === this.form.cycleYear,
    );

    if (!config) {
      return;
    }

    for (let i = 1; i <= config.totalCycles; i++) {
      this.cycleOptions.push(i);
    }

    if (this.cycleOptions.length > 0) {
      this.form.quarter = this.cycleOptions[0];
      this.updateQuarterDates();
    }
  }

  updateQuarterDates() {
    if (!this.form.cycleYear || !this.form.quarter) {
      return;
    }

    const config = this.cycleConfigurations.find(
      (c: any) => c.evaluationYear === this.form.cycleYear,
    );

    if (!config) {
      return;
    }

    const totalCycles = config.totalCycles;

    const fyStart = new Date(Number(this.form.cycleYear), 3, 1);

    const fyEnd = new Date(Number(this.form.cycleYear) + 1, 2, 31);

    const totalDays =
      Math.floor(
        (fyEnd.getTime() - fyStart.getTime()) / (1000 * 60 * 60 * 24),
      ) + 1;

    const daysPerCycle = Math.floor(totalDays / totalCycles);

    const startDate = new Date(fyStart);
    startDate.setDate(
      startDate.getDate() + (Number(this.form.quarter) - 1) * daysPerCycle,
    );

    const endDate = new Date(startDate);

    if (Number(this.form.quarter) === totalCycles) {
      endDate.setTime(fyEnd.getTime());
    } else {
      endDate.setDate(endDate.getDate() + daysPerCycle - 1);
    }

    this.form.startDate = this.formatForInput(startDate);
    this.form.endDate = this.formatForInput(endDate);
  }

  formatForInput(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  formatDate(dateString: string): string {
    if (!dateString) return '';

    const [year, month, day] = dateString.split('-');

    return `${day}/${month}/${year}`;
  }

  save(form: NgForm) {
    if (form.invalid) {
      Object.values(form.controls).forEach((control: any) =>
        control.control.markAsTouched(),
      );

      this.showMessage('Please fill all mandatory fields', 'error');
      return;
    }
    
    if (!this.form.cycleYear) {
      this.showMessage('Please select year', 'error');
      return;
    }

    if (!this.form.quarter) {
      this.showMessage('Please select cycle', 'error');
      return;
    }

    if (!this.form.startDate || !this.form.endDate) {
      this.showMessage('Please select dates', 'error');
      return;
    }

    if (this.form.startDate > this.form.endDate) {
      this.showMessage('Start date cannot be after end date', 'error');
      return;
    }

    const payload = {
      cycleYear: this.form.cycleYear,
      quarter: this.form.quarter,
      startDate: this.form.startDate,
      endDate: this.form.endDate,
    };

    const request = this.isEditMode
      ? this.http.put(`${this.baseUrl}/cycles/dates`, payload)
      : this.http.post(`${this.baseUrl}/cycles/create`, this.form);

    request.subscribe({
      next: () => {
        this.showMessage(
          this.isEditMode
            ? 'Cycle Updated Successfully'
            : 'Cycle Created Successfully',
          'success',
        );

        this.resetForm();

        this.loadCycles();
        this.loadActiveCycle();
      },
      error: (err) => {
        this.showMessage(err.error?.message || 'Operation failed', 'error');
      },
    });
  }

  openDeleteModal(cycleId: number) {
    this.selectedCycleId = cycleId;
    this.showDeleteModal = true;
  }

  closeDeleteModal() {
    this.showDeleteModal = false;
    this.selectedCycleId = null;
  }

  confirmDeleteCycle() {
    if (!this.selectedCycleId) {
      return;
    }

    this.http
      .delete(`${this.baseUrl}/cycles/delete?id=${this.selectedCycleId}`)
      .subscribe({
        next: () => {
          this.showMessage('Cycle deleted successfully', 'success');

          this.loadCycles();
          this.loadActiveCycle();

          this.closeDeleteModal();

          setTimeout(() => {
            window.location.reload();
          }, 500);
        },
        error: (err) => {
          this.showMessage(
            err.error?.message || 'Failed to delete cycle',
            'error',
          );

          this.closeDeleteModal();
        },
      });
  }

  resetForm() {
    this.form = {
      cycleYear: null,
      quarter: null,
      startDate: '',
      endDate: '',
      isActive: true,
      isLocked: false,
    };

    this.cycleOptions = [];

    this.isEditMode = false;
  }

  onActiveToggle(event: any, cycle: any) {
    if (!event.target.checked) {
      return;
    }

    this.http
      .post(`${this.baseUrl}/cycles/activate?id=${cycle.id}`, {})
      .subscribe({
        next: () => {
          this.loadCycles();
        },
        error: () => {
          this.showMessage('Activation failed', 'error');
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
