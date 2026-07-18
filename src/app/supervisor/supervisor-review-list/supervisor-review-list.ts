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
    this.router.navigate(['/dashboard/supervisor/review', emp.id]);
  }
}
