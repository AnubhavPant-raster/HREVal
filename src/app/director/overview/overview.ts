import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BaseChartDirective } from 'ng2-charts';
import { ReopenRequestService } from '../../shared/reopen-request';
import { Router } from '@angular/router';

@Component({
  selector: 'app-overview',
  imports: [CommonModule, FormsModule, BaseChartDirective],
  templateUrl: './overview.html',
  styleUrl: './overview.css',
})
export class Overview {
  year: number =
    Number(localStorage.getItem('year')) || new Date().getFullYear();
  cycle: number | null = null;
  years: number[] = [];
  cycles: number[] = [];

  data: any[] = [];
  stageCards: any[] = [];
  filteredData: any[] = [];
  employeeMap: { [key: number]: string } = {};

  selectedStage: string = 'ALL';

  private baseUrl = 'http://localhost:8090/api/v1';

  chartType: any = 'bar';

  chartData = {
    labels: [] as string[],
    datasets: [
      {
        data: [] as number[],
        label: 'Employee Count',
        backgroundColor: [
          '#2563eb',
          '#7c3aed',
          '#f59e0b',
          '#10b981',
          '#ef4444',
        ],
      },
    ],
  };

  chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
  };

  constructor(
    private http: HttpClient,
    private reopenRequestService: ReopenRequestService,
    private router: Router,
  ) {}

  ngOnInit() {
    const currentYear = new Date().getFullYear();

    this.years = [
      currentYear,
      currentYear + 1,
      currentYear + 2,
      currentYear + 3,
    ];

    this.loadEmployees();
    this.loadCycles(true);

    this.reopenRequestService.reopenRequest$.subscribe((request) => {
      if (!request) {
        return;
      }

      console.log('received', request);

      this.reopenRequestService.reopenRequest$.subscribe((request) => {
        if (!request) {
          return;
        }

        console.log('received', request);

        this.router.navigate(['/dashboard/director/reopen-request']);

        this.reopenRequestService.clear();
      });
    });
  }

  loadEmployees() {
    this.http.get(`${this.baseUrl}/users/getAll`).subscribe({
      next: (res: any) => {
        const users = res.data ?? [];

        users.forEach((user: any) => {
          this.employeeMap[user.id] =
            `${user.firstName || ''} ${user.lastName || ''}`.trim() ||
            user.username;
        });
      },
      error: (err) => {
        console.error('Failed to load employees', err);
      },
    });
  }

  loadDashboard() {
    if (this.cycle === null) {
      this.clearDashboard();
      return;
    }

    this.http
      .get(`${this.baseUrl}/dashboard/my`, {
        params: {
          year: this.year,
          cycle: this.cycle,
        },
      })
      .subscribe({
        next: (res: any) => {
          console.log('Dashboard Response:', res);

          const dashboardData = res.data ?? res;

          this.data = dashboardData;

          this.filteredData = [...dashboardData];

          this.generateStageCards();

          this.updateChart('ALL');
        },

        error: (err) => {
          console.error('Failed to load dashboard', err);

          this.clearDashboard();
        },
      });
  }

  loadCycles(useStoredCycle: boolean = false) {
    this.http
      .get(`${this.baseUrl}/cycles/configurations/cycles`, {
        params: {
          evaluationYear: this.year,
        },
      })
      .subscribe({
        next: (res: any) => {
          const data = res.data ?? res;

          console.log('Cycles response:', data);

          if (Array.isArray(data)) {
            this.cycles = data
              .map((c: any) =>
                typeof c === 'number' ? c : Number(c.cycle ?? c.cycleNumber),
              )
              .filter((c: number) => !isNaN(c));
          } else if (typeof data === 'number') {
            this.cycles = Array.from({ length: data }, (_, index) => index + 1);
          } else {
            this.cycles = [];
          }

          if (useStoredCycle) {
            const storedCycle = Number(localStorage.getItem('cycle'));

            if (this.cycles.includes(storedCycle)) {
              this.cycle = storedCycle;
            } else {
              this.cycle = this.cycles[0] ?? null;
            }
          } else {
            this.cycle = this.cycles[0] ?? null;
          }

          if (this.cycle !== null) {
            localStorage.setItem('cycle', this.cycle.toString());

            this.loadDashboard();
          } else {
            this.clearDashboard();
          }
        },

        error: (err) => {
          console.error('Failed to load cycles:', err);

          this.cycles = [];
          this.cycle = null;

          this.clearDashboard();
        },
      });
  }

  clearDashboard() {
    this.data = [];
    this.filteredData = [];
    this.stageCards = [];

    this.chartData = {
      labels: [],
      datasets: [
        {
          data: [],
          label: 'Employee Count',
          backgroundColor: [],
        },
      ],
    };
  }

  updateChart(stage: string) {
    if (stage === 'ALL') {
      this.chartType = 'bar';

      this.chartData = {
        labels: this.stageCards.map((x) => this.formatStage(x.stage)),
        datasets: [
          {
            data: this.stageCards.map((x) => x.count),
            label: 'Employees by Stage',
            backgroundColor: [
              '#2563eb',
              '#7c3aed',
              '#f59e0b',
              '#10b981',
              '#ef4444',
            ],
          },
        ],
      };

      return;
    }

    const rows = this.filteredData;

    this.chartType = 'pie';

    this.chartData = {
      labels: rows.map(
        (r) => this.employeeMap[r.employeeId] || `Emp ${r.employeeId}`,
      ),
      datasets: [
        {
          data: rows.map((r) => r.supervisorFinalScore || 0),
          label: 'Supervisor Score',
          backgroundColor: [
            '#2563eb',
            '#7c3aed',
            '#f59e0b',
            '#10b981',
            '#ef4444',
            '#06b6d4',
          ],
        },
      ],
    };
  }

  filterByStage(stage: string) {
    this.selectedStage = stage;

    if (stage === 'ALL') {
      this.filteredData = [...this.data];
    } else {
      this.filteredData = this.data.filter((item: any) => item.stage === stage);
    }

    this.updateChart(stage);
  }

  generateStageCards() {
    const stageMap: any = {};

    this.data.forEach((employee: any) => {
      const stage = employee.stage || 'UNKNOWN';

      if (!stageMap[stage]) {
        stageMap[stage] = 0;
      }

      stageMap[stage]++;
    });

    this.stageCards = Object.keys(stageMap).map((stage) => ({
      stage,
      count: stageMap[stage],
    }));

    console.log('Stage Cards:', this.stageCards);
  }

  formatStage(stage: string): string {
    return stage
      .replaceAll('_', ' ')
      .toLowerCase()
      .replace(/\b\w/g, (c) => c.toUpperCase());
  }

  getStageClass(stage: string): string {
    switch (stage) {
      case 'SELF_ASSESSMENT_OPEN':
        return 'blue-card';

      case 'SUPERVISOR_REVIEW':
        return 'orange-card';

      case 'HR_REVIEW':
        return 'purple-card';

      case 'COMPLETED':
        return 'green-card';

      default:
        return 'gray-card';
    }
  }

  onYearChange() {
    localStorage.setItem('year', this.year.toString());

    this.cycle = null;

    this.clearDashboard();

    this.loadCycles(false);
  }

  onCycleChange() {
    if (this.cycle === null) {
      return;
    }

    localStorage.setItem('cycle', this.cycle.toString());

    this.loadDashboard();
  }

  openEvaluation(row: any) {
    if (this.cycle === null) {
      return;
    }
    localStorage.setItem('employeeId', row.employeeId.toString());

    localStorage.setItem('year', this.year.toString());
    localStorage.setItem('cycle', this.cycle.toString());

    window.location.href = '/supervisor-evaluation';
  }
}
