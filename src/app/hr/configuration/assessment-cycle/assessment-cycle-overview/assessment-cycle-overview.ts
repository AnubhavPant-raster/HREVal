import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-assessment-cycle-overview',
  imports: [CommonModule, FormsModule],
  templateUrl: './assessment-cycle-overview.html',
  styleUrl: './assessment-cycle-overview.css',
})
export class AssessmentCycleOverview {
  constructor(private http: HttpClient) {}

  selectedYear: number | null = null;
  message: string = '';
  messageType: 'success' | 'error' | '' = '';

  private baseUrl = 'http://localhost:8090/api/v1'

  years: number[] = [];

  cycles: any[] = [];

  ngOnInit() {
    const currentYear = new Date().getFullYear();

    this.years = [
      currentYear - 1,
      currentYear,
      currentYear + 1,
      currentYear + 2,
    ];
  }

  loadCycles() {
    if (!this.selectedYear) {
      this.cycles = [];
      return;
    }

    this.http
      .get(
        `${this.baseUrl}/cycles/getAssessmentCyclesByYear?cycleYear=${this.selectedYear}`,
      )
      .subscribe({
        next: (res: any) => {
          this.cycles = res.data ?? [];
        },
        error: () => {
          this.showMessage('Failed to load assessment cycles','error');
          this.cycles = [];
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
