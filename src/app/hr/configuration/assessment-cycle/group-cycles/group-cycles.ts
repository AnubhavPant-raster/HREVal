import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EvaluationService } from '../../../../services/evaluation.service';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-group-cycles',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './group-cycles.html',
  styleUrl: './group-cycles.css',
})
export class GroupCycles {
  private baseUrl = 'http://localhost:8090/api/v1';

  selectedYear: number | null = 2026;

  years: number[] = [];

  userGroups: any[] = [];

  quarters: any[] = [];

  groupUsers: any = {};
  message: string = '';
  messageType: 'success' | 'error' | '' = '';

  constructor(
    private evalService: EvaluationService,
    private http: HttpClient,
  ) {}

  ngOnInit() {
    const currentYear = new Date().getFullYear();

    this.years = [
      currentYear - 1,
      currentYear,
      currentYear + 1,
      currentYear + 2,
    ];
    this.loadUserGroups();
    this.loadCyclesByYear();
  }

  loadUserGroups() {
    this.http.get(`${this.baseUrl}/organization/user-groups`).subscribe({
      next: (res: any) => {
        const groups = res.data ?? res;

        this.userGroups = groups.filter(
          (g: any) =>
            g.groupName === 'EMPLOYEE' ||
            g.groupName === 'SUPERVISOR' ||
            g.groupName === 'HR',
        );

        console.log('User Groups:', this.userGroups);
      },

      error: (err) => {
        console.error(err);
      },
    });
  }

  toggleQuarter(q: any) {
    q.open = !q.open;
  }

  activateQuarter(q: any) {
    const alreadyActive = this.quarters.find(
      (cycle) => cycle.isActive && cycle.id !== q.id,
    );

    if (alreadyActive) {
      this.showMessage(
        `${alreadyActive.name} is already active. Deactivate it first.`,
        'error',
      );
      return;
    }

    this.http.post(`${this.baseUrl}/cycles/activate?id=${q.id}`, {}).subscribe({
      next: () => {
        this.quarters.forEach((cycle) => {
          cycle.isActive = cycle.id === q.id;
        });

        const today = new Date();

        const startDate = new Date(q.startDate);

        const diffTime = today.getTime() - startDate.getTime();

        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays >= 7) {
          this.showMessage(
            `${q.name} activated. Assessment opening is delayed by ${diffDays} days`,
            'error',
          );
        } else {
          this.showMessage(`${q.name} activated`, 'success');
        }
      },

      error: (err) => {
        console.error(err);
        this.showMessage('Failed to activate cycle', 'error');
      },
    });
  }

  deleteQuarter(q: any) {
    this.http
      .delete(`${this.baseUrl}/cycles/delete?id=${q.id}`, {})
      .subscribe({
        next: () => {
          // q.isActive = false;
          this.showMessage(`${q.name} deleted`, 'success');
        },

        error: (err) => {
          console.error(err);
          this.showMessage(err?.error?.message, 'error');
        },
      });
  }

  deactivateQuarter(q: any) {
    this.http
      .put(`${this.baseUrl}/cycles/deactivate?id=${q.id}`, {})
      .subscribe({
        next: () => {
          q.isActive = false;
          this.showMessage(`${q.name} deactivated`, 'success');
        },

        error: (err) => {
          console.error(err);
          this.showMessage(err?.error?.message, 'error');
        },
      });
  }

  loadCyclesByYear() {
    if (!this.selectedYear) {
      return;
    }

    this.http
      .get(
        `${this.baseUrl}/cycles/getAssessmentCyclesByYear?cycleYear=${this.selectedYear}`,
      )
      .subscribe({
        next: (res: any) => {
          const cycles = res.data ?? [];

          this.quarters = cycles.map((c: any) => ({
            id: c.id,
            cycle: c.quarter,
            name: `Q${c.quarter}`,
            startDate: c.startDate,
            endDate: c.endDate,
            isActive: c.isActive,
            open: false,
          }));

          console.log(this.quarters);
        },

        error: (err) => {
          console.error(err);
        },
      });
  }

  hasActiveCycle(): boolean {
    return this.quarters.some((q) => q.isActive);
  }

  loadEmployeesByGroup(groupId: number, cycle: number) {
    if (!this.selectedYear) {
      this.showMessage('Select year', 'error');
      return;
    }

    const key = `${groupId}_${cycle}`;

    this.http
      .get(`${this.baseUrl}/organization/getUserByGroupId?groupId=${groupId}`)
      .subscribe({
        next: (userRes: any) => {
          const users = userRes.data ?? [];

          console.log(this.quarters);
          

          this.http
            .get(
              `${this.baseUrl}/cycles/getEmployeeEvaluationStatusByGroup?evaluationYear=${this.selectedYear}&groupId=${groupId}&evaluationCycle=${cycle}`,
            )
            .subscribe({
              next: (statusRes: any) => {
                const statuses = statusRes.data ?? [];
                console.log('statuses:', statuses);

                this.groupUsers[key] = users.map((u: any) => {
                  const existing = statuses.find(
                    (s: any) =>
                      s.employeeId === u.id && s.evaluationCycle === cycle,
                  );
                  console.log('Employee:', u.id, 'Stage:', existing?.stage);

                  return {
                    ...u,
                    stage: existing?.stage || null,
                    evaluationCycle: existing?.evaluationCycle || null,
                    isOpened:existing?.cycleOpened || false
                  };
                });

                console.log(this.groupUsers[key]);
              },

              error: (err) => {
                console.error(err);
              },
            });
        },

        error: (err) => {
          console.error(err);
        },
      });
  }

  getEmployees(groupId: number, cycle: number) {
    const key = `${groupId}_${cycle}`;

    return this.groupUsers[key] || [];
  }

  openEmployee(emp: any, cycle: number) {
    const payload = {
      employeeId: emp.id,
      year: this.selectedYear,
      cycle: cycle,
    };

    this.http
      .post(`${this.baseUrl}/evaluation/open-employee`, payload)
      .subscribe({
        next: () => {
          emp.stage = 'KRA_KPI_DRAFT';
          emp.isOpened = true;
          emp.cycleOpened=true;

          console.log('After:', emp.stage);

          this.showMessage(
            `${emp.firstName} ${emp.lastName} opened successfully`,
            'success',
          );
        },

        error: (err) => {
          console.error(err);
          this.showMessage(
            err.error?.message || 'Failed to open employee',
            'error',
          );
        },
      });
  }

  openGroup(groupId: number, cycle: number) {
    if (!this.selectedYear) {
      this.showMessage('Select year', 'error');
      return;
    }

    const payload = {
      groupId: groupId,
      year: this.selectedYear,
      cycle: cycle,
    };

    console.log(payload);

    this.http.post(`${this.baseUrl}/evaluation/open-group`, payload).subscribe({
      next: () => {
        this.showMessage('Group opened successfully', 'success');

        this.loadEmployeesByGroup(groupId, cycle);
      },

      error: (err) => {
        console.error(err);
        this.showMessage('Failed to open group', 'error');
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
