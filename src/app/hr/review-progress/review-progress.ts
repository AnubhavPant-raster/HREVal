import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';

import { BaseChartDirective } from 'ng2-charts';

import {
  Chart,
  CategoryScale,
  LinearScale,
  BarElement,
  BarController,
  PieController,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

Chart.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  BarController,
  PieController,
  Title,
  Tooltip,
  Legend,
);

@Component({
  selector: 'app-review-progress',
  standalone: true,
  imports: [CommonModule, BaseChartDirective],
  templateUrl: './review-progress.html',
  styleUrl: './review-progress.css',
})
export class ReviewProgress {
  activeTab: string = 'department';

  departmentData: any[] = [];
  employeeData: any[] = [];
  gradeData: any[] = [];
  topData: any[] = [];
  underData: any[] = [];

  private baseUrl = 'http://localhost:8090/api/v1';

  chartLabels: string[] = [];

  chartData: any[] = [
    {
      data: [],
      label: '',
    },
  ];

  chartType: any = 'bar';

  chartOptions: any = {
    responsive: true,

    maintainAspectRatio: false,

    animation: {
      duration: 1400,
    },

    plugins: {
      legend: {
        display: true,
        position: 'top',

        labels: {
          color: '#0f172a',

          font: {
            size: 14,
            weight: '600',
          },
        },
      },

      tooltip: {
        backgroundColor: '#0f172a',

        titleColor: '#ffffff',

        bodyColor: '#ffffff',

        padding: 14,

        cornerRadius: 12,
      },
    },

    scales: {
      x: {
        ticks: {
          color: '#334155',

          font: {
            weight: '600',
          },
        },

        grid: {
          display: false,
        },
      },

      y: {
        beginAtZero: true,

        ticks: {
          color: '#334155',
        },

        grid: {
          color: '#e2e8f0',
        },
      },
    },
  };

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.changeTab('department');
  }

  getGradientColors(count: number) {
    const colors = [
      '#1e3a8a',
      '#2563eb',
      '#0f766e',
      '#0891b2',
      '#475569',
      '#64748b',
      '#7c3aed',
      '#334155',
      '#0369a1',
      '#15803d',
    ];

    return Array.from({ length: count }, (_, i) => colors[i % colors.length]);
  }

  changeTab(tab: string) {
    this.activeTab = tab;

    // ======================================
    // DEPARTMENT PERFORMANCE
    // ======================================

    if (tab === 'department') {
      this.http
        .get(`${this.baseUrl}/reports/department-performance`)
        .subscribe({
          next: (res: any) => {
            this.departmentData = res.data ?? [];

            this.chartType = 'bar';

            this.chartLabels = this.departmentData.map(
              (d: any) => d.departmentName,
            );

            this.chartData = [
              {
                data: this.departmentData.map(
                  (d: any) => d.averageSupervisorScore,
                ),

                label: 'Average Supervisor Score',

                backgroundColor: this.getGradientColors(
                  this.departmentData.length,
                ),

                borderColor: '#ffffff',

                borderWidth: 2,

                hoverBorderWidth: 4,

                borderRadius: 14,

                borderSkipped: false,
              },
            ];
          },

          error: (err) => {
            console.error(err);

            this.departmentData = [];
          },
        });
    }

    // ======================================
    // EMPLOYEE PERFORMANCE
    // ======================================
    else if (tab === 'employee') {
      this.http.get(`${this.baseUrl}/reports/employee-performance`).subscribe({
        next: (res: any) => {
          this.employeeData = res.data ?? [];

          this.chartType = 'bar';

          this.chartLabels = this.employeeData.map((e: any) => e.employeeName);

          this.chartData = [
            {
              data: this.employeeData.map((e: any) => e.totalSupervisorScore),

              label: 'Supervisor Score',

              backgroundColor: this.getGradientColors(this.employeeData.length),

              borderRadius: 12,

              borderSkipped: false,

              borderColor: '#ffffff',

              borderWidth: 2,
            },
          ];
        },

        error: (err) => {
          console.error(err);

          this.employeeData = [];
        },
      });
    }

    // ======================================
    // GRADE DISTRIBUTION
    // ======================================
    else if (tab === 'grade') {
      this.http.get(`${this.baseUrl}/reports/grade-distribution`).subscribe({
        next: (res: any) => {
          this.gradeData = res.data ?? [];

          this.chartType = 'pie';

          this.chartLabels = this.gradeData.map((g: any) => g.finalRating);

          this.chartData = [
            {
              data: this.gradeData.map((g: any) => g.employeeCount),

              backgroundColor: this.getGradientColors(this.gradeData.length),

              borderColor: '#ffffff',

              borderWidth: 3,

              hoverOffset: 24,
            },
          ];
        },

        error: (err) => {
          console.error(err);

          this.gradeData = [];
        },
      });
    }

    // ======================================
    // TOP PERFORMERS
    // ======================================
    else if (tab === 'top') {
      this.http.get(`${this.baseUrl}/reports/top-performers`).subscribe({
        next: (res: any) => {
          this.topData = res.data ?? [];

          this.chartType = 'bar';

          this.chartLabels = this.topData.map((t: any) => t.employeeName);

          this.chartData = [
            {
              data: this.topData.map((t: any) => t.supervisorTotalScore),

              label: 'Top Performer Score',

              backgroundColor: this.getGradientColors(this.topData.length),

              borderRadius: 14,

              borderSkipped: false,

              borderColor: '#ffffff',

              borderWidth: 2,
            },
          ];
        },

        error: (err) => {
          console.error(err);

          this.topData = [];
        },
      });
    }

    // ======================================
    // UNDER PERFORMERS
    // ======================================
    else if (tab === 'under') {
      this.http.get(`${this.baseUrl}/reports/under-performers`).subscribe({
        next: (res: any) => {
          this.underData = res.data ?? [];

          this.chartType = 'bar';

          this.chartLabels = this.underData.map((u: any) => u.employeeName);

          this.chartData = [
            {
              data: this.underData.map((u: any) => u.supervisorTotalScore),

              label: 'Under Performer Score',

              backgroundColor: this.getGradientColors(this.underData.length),

              borderRadius: 14,

              borderSkipped: false,

              borderColor: '#ffffff',

              borderWidth: 2,
            },
          ];
        },

        error: (err) => {
          console.error(err);

          this.underData = [];
        },
      });
    }
  }
}
