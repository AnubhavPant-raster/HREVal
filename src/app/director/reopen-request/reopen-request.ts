import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-reopen-request',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './reopen-request.html',
  styleUrl: './reopen-request.css',
})
export class ReopenRequest {
  private baseUrl = 'http://localhost:8090/api/v1';

  requests: any[] = [];

  employeeNames: string[] = [];

  selectedEmployee = '';

  filteredRequests: any[] = [];

  message: string = '';
  messageType: 'success' | 'error' | '' = '';

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.loadPendingRequests();
  }

  loadPendingRequests() {
    const loggedInUserId = Number(localStorage.getItem('userId'));

    this.http
      .get<any>(`${this.baseUrl}/evaluation/reopen-requests/pending`)
      .subscribe({
        next: (pendingRes) => {
          const pendingRequests = pendingRes.data ?? [];

          this.http.get<any>(`${this.baseUrl}/users/getAll`).subscribe({
            next: (userRes) => {
              const employees = userRes.data ?? [];

              this.requests = pendingRequests.filter((request: any) => {
                const triggeredByUser = employees.find(
                  (emp: any) => emp.id === request.triggeredBy,
                );

                if (!triggeredByUser) {
                  return false;
                }

                return (
                  triggeredByUser.supervisorId === loggedInUserId ||
                  triggeredByUser.hrId === loggedInUserId
                );
              });

              this.employeeNames = [
                ...new Set(this.requests.map((r) => r.employeeName)),
              ];
            },

            error: (err) => console.error(err),
          });
        },

        error: (err) => console.error(err),
      });
  }

  onEmployeeChange() {
    this.filteredRequests = this.requests.filter(
      (r) => r.employeeName === this.selectedEmployee,
    );
  }

  reopen(request: any) {
    this.http
      .post(
        `${this.baseUrl}/evaluation/reopens/process`,
        {},
        {
          params: {
            transitionHistoryId: request.transitionHistoryId,
          },
        },
      )
      .subscribe({
        next: () => {
          this.showMessage('Assessment reopened successfully.','success');

          this.filteredRequests = this.filteredRequests.filter(
            (x) => x.transitionHistoryId !== request.transitionHistoryId,
          );

          this.requests = this.requests.filter(
            (x) => x.transitionHistoryId !== request.transitionHistoryId,
          );
        },

        error: (err) => console.error(err),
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
