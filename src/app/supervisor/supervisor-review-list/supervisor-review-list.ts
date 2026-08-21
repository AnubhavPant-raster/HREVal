import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-supervisor-review-list',
  imports: [CommonModule],
  templateUrl: './supervisor-review-list.html',
  styleUrl: './supervisor-review-list.css',
})
export class SupervisorReviewList {
  private baseUrl = 'http://localhost:8090/api/v1';

  employees: any[] = [];
  showEscalationModal = false;
  escalationMessage = '';
  selectedEmployee: any = null;

  constructor(
    private http: HttpClient,
    private router: Router,
  ) {}

  ngOnInit() {
    this.loadEmployees();
  }

  loadEmployees() {
    this.http
      .get(`${this.baseUrl}/kra/temp/submitted`)
      .subscribe((res: any) => {
        const submitted = res.data ?? res;

        console.log('Submitted KRAs:', submitted);

        const grouped: any = {};

        submitted.forEach((kra: any) => {
          grouped[kra.employeeId] = true;
        });

        console.log('Grouped employee IDs:', grouped);

        const supervisorId = Number(localStorage.getItem('userId'));

        this.http
          .get(`${this.baseUrl}/users/getAll`)
          .subscribe((userRes: any) => {
            const users = userRes.data ?? userRes;

            console.log('All users:', users);
            console.log('Supervisor ID:', supervisorId);

            // this.employees = users.filter(
            //   (u: any) => u.supervisorId === supervisorId && grouped[u.id],
            // );

            const filtered = users.filter(
              (u: any) => u.supervisorId === supervisorId && grouped[u.id],
            );

            console.log('Filtered employees:', filtered);

            this.employees = filtered;

            console.log(this.employees);
          });
      });
  }

  openReview(emp: any) {
    const evaluationYear =
      Number(localStorage.getItem('year')) || new Date().getFullYear();

    const evaluationCycle = Number(localStorage.getItem('cycle')) || 1;

    this.http
      .get(`${this.baseUrl}/cycleStatus/elapsed-days`, {
        params: {
          employeeId: emp.id,
          evaluationYear,
          evaluationCycle,
        },
      })
      .subscribe({
        next: (res: any) => {
          console.log('Elapsed Days Response:', res);

          // Assuming response:
          // {
          //   success: true,
          //   message: "...",
          //   data: {
          //      elapsedDays: 0
          //   }
          // }

          const elapsedDays = Number(res.data?.remainingDays);

          if (elapsedDays <= 0) {
            this.router.navigate(['/dashboard/supervisor/review', emp.id]);
          } else {
            this.selectedEmployee = emp;

            this.escalationMessage =
              'The review window has expired. You can send a reopen request.';

            this.showEscalationModal = true;
          }
        },
        error: (err) => {
          console.error(err);

          this.escalationMessage =
            'Unable to verify escalation status. Please try again.';
          this.showEscalationModal = true;
        },
      });
  }

  sendReopenRequest() {
    if (!this.selectedEmployee) {
      return;
    }

    const payload = {
      employeeId: this.selectedEmployee.id,
      year: Number(localStorage.getItem('year')) || new Date().getFullYear(),
      cycle: Number(localStorage.getItem('cycle')) || 1,
    };

    this.http
      .post(`${this.baseUrl}/evaluation/reopen-request`, payload)
      .subscribe({
        next: (res: any) => {
          alert(res.message || 'Reopen request submitted successfully.');

          this.showEscalationModal = false;
          this.selectedEmployee = null;
        },
        error: (err) => {
          console.error(err);

          alert(err.error?.message || 'Failed to submit reopen request.');
        },
      });
  }
}
