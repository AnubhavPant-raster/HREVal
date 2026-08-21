import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { ChartType } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';

@Component({
  selector: 'app-final-evaluation',
  imports: [CommonModule, FormsModule, BaseChartDirective],
  templateUrl: './final-evaluation.html',
  styleUrl: './final-evaluation.css',
})
export class FinalEvaluation {
  private baseUrl = 'http://localhost:8090/api/v1';

  employees: any[] = [];
  selectedEmployeeId: number | null = null;
  selectedYear = new Date().getFullYear();
  showLockModal = false;
  message: string = '';
  reviewSaved = false;
  messageType: 'success' | 'error' | '' = '';
  totalCycles = 0;

  role = (localStorage.getItem('role') || '').toUpperCase();

  salaryHistory: any[] = [];

  isEditingSalaryHistory = false;

  lineChartType: ChartType = 'line';

  salaryChartData = {
    labels: [] as string[],
    datasets: [
      {
        label: 'Annual CTC',
        data: [] as number[],
        borderColor: '#2563eb',
        backgroundColor: 'rgba(37,99,235,0.15)',
        fill: true,
        tension: 0.35,
        pointRadius: 5,
        pointHoverRadius: 7,
      },
    ],
  };

  salaryChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
      },
    },
  };

  yearlyReview: any = {
    quarters: [],
    promotionDecision: '',
    incrementPercentage: null,
    bonusDecision: '',
    retentionStatus: '',
    directorFinalRemark: '',
    isLocked: false,
  };

  years: number[] = [];

  constructor(private http: HttpClient) {}

  ngOnInit() {
    const currentYear = new Date().getFullYear();

    this.years = [
      currentYear - 1,
      currentYear,
      currentYear + 1,
      currentYear + 2,
    ];
    this.loadEmployees();
  }

  loadEmployees() {
    this.http.get(`${this.baseUrl}/users/getAll`).subscribe({
      next: (res: any) => {
        const users = res.data ?? res;

        this.employees = users.filter(
          (user: any) => user.role?.toUpperCase() === 'EMPLOYEE',
        );
      },
      error: (err) => {
        console.error('Failed to load employees', err);
      },
    });
  }

  addSalaryRow() {
    const lastRow = this.salaryHistory[this.salaryHistory.length - 1];

    const nextYear = lastRow
      ? Number(lastRow.year) + 1
      : new Date().getFullYear();

    this.salaryHistory.push({
      year: nextYear,
      salary: null,
    });
  }

  addSalaryColumn() {
    const lastRow = this.salaryHistory[this.salaryHistory.length - 1];

    const nextYear = lastRow?.year
      ? Number(lastRow.year) + 1
      : new Date().getFullYear();

    this.salaryHistory.push({
      year: nextYear,
      salary: null,
    });
  }

  removeSalaryRow(index: number) {
    this.salaryHistory.splice(index, 1);
  }

  saveSalaryRow(row: any) {
    console.log('saved');
  }

  editSalaryHistory() {
    this.isEditingSalaryHistory = true;
  }

  saveSalaryHistory() {
    if (!this.selectedEmployeeId) {
      return;
    }

    const requests = this.salaryHistory.map((row: any) => {
      const payload = {
        employeeId: this.selectedEmployeeId,
        evaluationYear: row.year,
        annualCtc: row.salary,
      };

      if (row.id) {
        return this.http.put(
          `${this.baseUrl}/employeeCompensation/update?id=${row.id}`,
          payload,
        );
      }

      return this.http.post(
        `${this.baseUrl}/employeeCompensation/save`,
        payload,
      );
    });

    Promise.all(requests.map((r: any) => r.toPromise()))
      .then(() => {
        this.isEditingSalaryHistory = false;

        this.showMessage('Salary history updated successfully', 'success');

        this.loadSalaryHistory();
      })
      .catch((err) => {
        console.error(err);

        this.showMessage('Failed to save salary history', 'error');
      });
  }

  deleteSalaryHistory() {
    if (!this.selectedEmployeeId) {
      return;
    }

    this.http
      .delete(`${this.baseUrl}/employeeCompensation/delete`, {
        params: {
          employeeId: this.selectedEmployeeId,
        },
      })
      .subscribe({
        next: () => {
          this.loadSalaryHistory();
          this.showMessage('Salary history deleted successfully', 'success');
        },
        error: (err) => {
          console.error(err);
          this.showMessage(
            err.error?.message || 'Failed to delete salary history',
            'error',
          );
        },
      });
  }

  loadCycleConfiguration() {
    console.log('ok');

    this.http.get(`${this.baseUrl}/cycles/configurations`).subscribe({
      next: (res: any) => {
        const configs = res.data ?? [];

        const config = configs.find(
          (c: any) => c.evaluationYear === this.selectedYear,
        );

        this.totalCycles = config?.totalCycles ?? 0;
      },
    });
  }

  loadYearlyReview() {
    this.loadCycleConfiguration();
    if (!this.selectedEmployeeId) {
      this.showMessage('Please select employee', 'error');
      return;
    }

    this.http
      .get(
        `${this.baseUrl}/reviews/yearly/view?employeeId=${this.selectedEmployeeId}&year=${this.selectedYear}`,
      )
      .subscribe({
        next: (res: any) => {
          this.yearlyReview = res.data ?? res;
          this.reviewSaved =
            !!this.yearlyReview.promotionDecision &&
            this.yearlyReview.incrementPercentage != null &&
            !!this.yearlyReview.bonusDecision &&
            !!this.yearlyReview.retentionStatus &&
            !!this.yearlyReview.directorFinalRemark;

          if (!this.yearlyReview.quarters) {
            this.yearlyReview.quarters = [];
          }
          console.log('YEARLY REVIEW:', this.yearlyReview);
          console.log('QUARTERS:', this.yearlyReview.quarters);
          this.loadSalaryHistory();
        },
        error: (err) => {
          console.error(err);
          this.showMessage('Failed to load yearly review', 'error');
        },
      });
  }

  loadSalaryHistory() {
    if (!this.selectedEmployeeId) {
      return;
    }

    this.http
      .get(`${this.baseUrl}/employeeCompensation/evaluationYear`, {
        params: {
          employeeId: this.selectedEmployeeId,
        },
      })
      .subscribe({
        next: (yearRes: any) => {
          const years: number[] = yearRes.data ?? [];

          this.http.get(`${this.baseUrl}/employeeCompensation/all`).subscribe({
            next: (res: any) => {
              const allData = res.data ?? [];

              const employeeData = allData.filter(
                (x: any) => x.employeeId === this.selectedEmployeeId,
              );

              this.salaryHistory = years.map((year: number) => {
                const existing = employeeData.find(
                  (x: any) => x.evaluationYear === year,
                );

                return {
                  id: existing?.id ?? null,
                  year,
                  salary: existing?.annualCtc ?? null,
                };
              });

              this.updateSalaryChart();

              if (this.salaryHistory.length === 0) {
                const currentYear = new Date().getFullYear();

                for (
                  let year = currentYear - 2;
                  year <= currentYear + 2;
                  year++
                ) {
                  this.salaryHistory.push({
                    id: null,
                    year,
                    salary: null,
                  });
                }
              }

              this.updateSalaryChart();
            },
            error: (err) => {
              console.error(err);
            },
          });
        },
        error: (err) => {
          console.error(err);

          const currentYear = new Date().getFullYear();

          this.salaryHistory = [];

          for (let year = currentYear - 2; year <= currentYear + 2; year++) {
            this.salaryHistory.push({
              id: null,
              year,
              salary: null,
            });
          }

          this.updateSalaryChart();
        },
      });
  }

  canSaveReview(): boolean {
    return !!(
      this.yearlyReview.promotionDecision?.trim() &&
      this.yearlyReview.incrementPercentage !== null &&
      this.yearlyReview.incrementPercentage !== undefined &&
      this.yearlyReview.incrementPercentage !== '' &&
      this.yearlyReview.bonusDecision?.trim() &&
      this.yearlyReview.retentionStatus?.trim() &&
      this.yearlyReview.directorFinalRemark?.trim()
    );
  }

  saveYearlyReview(form:NgForm) {
    if (!this.selectedEmployeeId) {
      this.showMessage('Please select employee', 'error');
      return;
    }

    if (form.invalid) {
      Object.values(form.controls).forEach((control: any) =>
        control.control.markAsTouched(),
      );

      this.showMessage('Please fill all mandatory fields', 'error');
      return;
    }

    if (
      !this.yearlyReview.promotionDecision?.trim() ||
      this.yearlyReview.incrementPercentage === null ||
      this.yearlyReview.incrementPercentage === undefined ||
      this.yearlyReview.incrementPercentage === '' ||
      !this.yearlyReview.bonusDecision?.trim() ||
      !this.yearlyReview.retentionStatus?.trim() ||
      !this.yearlyReview.directorFinalRemark?.trim()
    ) {
      this.showMessage('Please fill all review fields before saving', 'error');
      return;
    }

    const payload = {
      employeeId: this.selectedEmployeeId,
      year: this.selectedYear,
      promotionDecision: this.yearlyReview.promotionDecision,
      incrementPercentage: this.yearlyReview.incrementPercentage,
      bonusDecision: this.yearlyReview.bonusDecision,
      retentionStatus: this.yearlyReview.retentionStatus,
      directorFinalRemark: this.yearlyReview.directorFinalRemark,
    };

    this.http.post(`${this.baseUrl}/reviews/yearly/save`, payload).subscribe({
      next: () => {
        this.reviewSaved = true;
        this.showMessage('Yearly review saved successfully', 'success');
      },
      error: (err) => {
        console.error(err);
        this.showMessage('Failed to save yearly review', 'error');
      },
    });
  }

  canLock(): boolean {
    if (this.yearlyReview.isLocked) {
      return false;
    }

    if (!this.reviewSaved) {
      return false;
    }

    if (!this.totalCycles) {
      return false;
    }

    const quarters = this.yearlyReview.quarters || [];
    const availableCycles = quarters.map((q: any) => Number(q.cycle));

    for (let cycle = 1; cycle <= this.totalCycles; cycle++) {
      if (!availableCycles.includes(cycle)) {
        return false;
      }
    }

    return true;
  }

  canEdit(): boolean {
    return !this.yearlyReview.isLocked;
  }

  openLockModal() {
    if (!this.selectedEmployeeId) {
      return;
    }

    this.showLockModal = true;
  }

  closeLockModal() {
    this.showLockModal = false;
  }

  confirmLockYearlyReview() {
    if (!this.selectedEmployeeId) {
      return;
    }
    this.showLockModal = false;

    this.http
      .patch(
        `${this.baseUrl}/reviews/yearly/lock?employeeId=${this.selectedEmployeeId}&year=${this.selectedYear}`,
        {},
      )
      .subscribe({
        next: () => {
          this.yearlyReview.isLocked = true;
          this.showMessage('Yearly review locked successfully', 'success');
        },
        error: (err) => {
          console.error(err);
          this.showMessage('Failed to lock yearly review', 'error');
        },
      });
  }

  saveSalary(row: any) {
    if (!this.selectedEmployeeId || row.salary == null) {
      return;
    }

    const payload = {
      employeeId: this.selectedEmployeeId,
      evaluationYear: row.year,
      annualCtc: row.salary,
    };

    if (row.id) {
      this.http
        .put(
          `${this.baseUrl}/employeeCompensation/update?id=${row.id}`,
          payload,
        )
        .subscribe({
          next: () => {
            this.updateSalaryChart();
            this.showMessage('Salary updated successfully', 'success');
          },
          error: (err) => {
            console.error(err);
            this.showMessage('Failed to update salary', 'error');
          },
        });
    } else {
      this.http
        .post(`${this.baseUrl}/employeeCompensation/save`, payload)
        .subscribe({
          next: (res: any) => {
            row.id = res.data?.id;

            this.updateSalaryChart();
            this.showMessage('Salary saved successfully', 'success');
          },
          error: (err) => {
            console.error(err);
            this.showMessage('Failed to save salary', 'error');
          },
        });
    }
  }

  toggleSalaryEdit() {
    if (this.isEditingSalaryHistory) {
      this.isEditingSalaryHistory = false;
      this.showMessage('Salary history updated successfully', 'success');
    } else {
      this.isEditingSalaryHistory = true;
    }
  }

  updateSalaryChart() {
    this.salaryChartData = {
      labels: this.salaryHistory.map((x) => x.year.toString()),
      datasets: [
        {
          label: 'Annual CTC',
          data: this.salaryHistory.map((x) => x.salary ?? 0),
          borderColor: '#2563eb',
          backgroundColor: 'rgba(37,99,235,0.15)',
          fill: true,
          tension: 0.35,
          pointRadius: 5,
          pointHoverRadius: 7,
        },
      ],
    };

    console.log(this.salaryHistory);
    console.log(this.salaryChartData);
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
