import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { BaseChartDirective } from 'ng2-charts';

@Component({
  selector: 'app-hr-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, BaseChartDirective],
  templateUrl: './hr-dashboard.html',
  styleUrl: './hr-dashboard.css',
})
export class HrDashboard {
  year: number =
    Number(localStorage.getItem('year')) || new Date().getFullYear();
  cycle: number | null = null;
  years: number[] = [];

  cycles: number[] = [];

  data: any[] = [];
  stageCards: any[] = [];
  filteredData: any[] = [];
  employeeMap: { [key: number]: string } = {};
  logs: any[] = [];
  excludedUserIds = new Set<number>();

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

  constructor(private http: HttpClient) {}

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
  }

  loadEmployees() {
    const loggedInUserId = Number(localStorage.getItem('userId'));

    this.http.get(`${this.baseUrl}/users/getAll`).subscribe({
      next: (res: any) => {
        const users = res.data ?? [];

        const loggedInUser = users.find(
          (user: any) => Number(user.id) === loggedInUserId,
        );

        
        const supervisorId = loggedInUser?.supervisorId
          ? Number(loggedInUser.supervisorId)
          : null;

        
        this.employeeMap = {};
        this.excludedUserIds.clear();

        if (!isNaN(loggedInUserId)) {
          this.excludedUserIds.add(loggedInUserId);
        }

        
        if (supervisorId !== null && !isNaN(supervisorId)) {
          this.excludedUserIds.add(supervisorId);
        }

        users.forEach((user: any) => {
          if (user.role?.toUpperCase() === 'DIRECTOR') {
            this.excludedUserIds.add(Number(user.id));
          }
        });

        console.log('Excluded User IDs:', [...this.excludedUserIds]);


        users
          .filter((user: any) => !this.excludedUserIds.has(Number(user.id)))
          .forEach((user: any) => {
            this.employeeMap[user.id] =
              `${user.firstName || ''} ${user.lastName || ''}`.trim() ||
              user.username;
          });

        console.log('Employee Map:', this.employeeMap);

        this.loadDashboard();
      },

      error: (err) => {
        console.error('Failed to load employees', err);
        this.loadDashboard();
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
            this.data = [];
            this.filteredData = [];
            this.stageCards = [];
          }
        },

        error: (err) => {
          console.error('Failed to load cycles:', err);

          this.cycles = [];
          this.cycle = null;
          this.data = [];
          this.filteredData = [];
          this.stageCards = [];
        },
      });
  }

  loadDashboard() {
    if (this.cycle === null) {
      this.data = [];
      this.filteredData = [];
      this.stageCards = [];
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

          const allDashboardData = dashboardData || [];

        
          this.data = allDashboardData.filter(
            (row: any) => !this.excludedUserIds.has(Number(row.employeeId)),
          );

          this.filteredData = [...this.data];

          this.selectedStage = 'ALL';

          this.generateStageCards();
          this.updateChart('ALL');
        },

        error: (err) => {
          console.error('Failed', err);

          this.data = [];
          this.filteredData = [];
          this.stageCards = [];
        },
      });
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

    this.data = [];
    this.filteredData = [];
    this.stageCards = [];

    this.loadCycles(false);
  }

  onCycleChange() {
    if (this.cycle === null) {
      this.data = [];
      this.filteredData = [];
      this.stageCards = [];
      return;
    }
    localStorage.setItem('cycle', this.cycle.toString());
    this.loadDashboard();
  }

  openEvaluation(row: any) {
    localStorage.setItem('employeeId', row.employeeId.toString());

    this.year =
      Number(localStorage.getItem('year')) || new Date().getFullYear();
    this.cycle = Number(localStorage.getItem('cycle')) || 1;

    localStorage.setItem('year', this.year.toString());
    localStorage.setItem('cycle', this.cycle.toString());

    window.location.href = '/supervisor-evaluation';
  }
}
