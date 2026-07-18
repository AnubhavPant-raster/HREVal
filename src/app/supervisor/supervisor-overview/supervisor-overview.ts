import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-supervisor-overview',
  imports: [CommonModule, FormsModule],
  templateUrl: './supervisor-overview.html',
  styleUrl: './supervisor-overview.css',
})
export class SupervisorOverview {
  year!: number;
  cycle!: number;

  data: any[] = [];

  stageCards: any[] = [];
  filteredData: any[] = [];

  selectedStage: string = 'ALL';

  private baseUrl = 'http://localhost:8090/api/v1';

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.year = Number(localStorage.getItem('year')) || 2026;
    this.cycle = Number(localStorage.getItem('cycle')) || 1;

    console.log('Supervisor Overview Year:', this.year);
    console.log('Supervisor Overview Cycle:', this.cycle);

    this.loadDashboard();
  }

  loadDashboard() {
    this.http
      .get(`${this.baseUrl}/dashboard/my`, {
        params: {
          year: this.year.toString(),
          cycle: this.cycle.toString(),
        },
      })
      .subscribe({
        next: (res: any) => {
          console.log('Dashboard Response:', res);

          this.data = res.data ?? res ?? [];

          this.filteredData = [...this.data];

          this.generateStageCards();
        },

        error: (err) => {
          console.error('Failed', err);

          this.data = [];
          this.filteredData = [];
          this.stageCards = [];
        },
      });
  }

  filterByStage(stage: string) {
    this.selectedStage = stage;

    if (stage === 'ALL') {
      this.filteredData = [...this.data];
      return;
    }

    this.filteredData = this.data.filter(
      (item: any) => item.stage === stage,
    );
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

    this.stageCards = [
      {
        stage: 'ALL',
        count: this.data.length,
      },
      ...Object.keys(stageMap).map((stage) => ({
        stage,
        count: stageMap[stage],
      })),
    ];

    console.log('Stage Cards:', this.stageCards);
  }

  formatStage(stage: string): string {
    if (stage === 'ALL') return 'Total Employees';

    return stage
      .replaceAll('_', ' ')
      .toLowerCase()
      .replace(/\b\w/g, (c) => c.toUpperCase());
  }

  getStageClass(stage: string): string {
    switch (stage) {
      case 'ALL':
        return 'blue-card';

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

  openEvaluation(row: any) {
    localStorage.setItem('employeeId', row.employeeId);
    localStorage.setItem('year', this.year.toString());
    localStorage.setItem('cycle', this.cycle.toString());

    window.location.href = '/supervisor-evaluation';
  }
}