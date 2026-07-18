import { CommonModule } from '@angular/common';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-notification-logs',
  imports: [CommonModule,FormsModule],
  templateUrl: './notification-logs.html',
  styleUrl: './notification-logs.css',
})
export class NotificationLogs {
  private baseUrl = 'http://localhost:8090/api/v1';

  logs: any[] = [];
  loading = false;
  employees: { id: number; firstName: string; lastName:string }[] = [];
  selectedEmployeeId: number | null = null;

  currentPage = 0;
  pageSize = 10;
  totalPages = 0;
  totalElements = 0;

  message: string = '';
  messageType: 'success' | 'error' | '' = '';

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.loadEmployees();
    this.loadLogs();
  }

  loadEmployees() {
    this.http
      .get(`${this.baseUrl}/users/getAll`)
      .subscribe((res: any) => {
        const users = res.data ?? [];

        this.employees = users
          .filter((u: any) => u.role === 'EMPLOYEE')
          .map((u: any) => ({
            id: u.id,
            firstName: u.firstName,
            lastName: u.lastName
          }));
      });
  }

  loadLogs() {
    if (!this.selectedEmployeeId){
      this.showMessage('Please select an employee','error');
      return;
    }

    this.loading = true;

    const params = new HttpParams()
      .set('userId', this.selectedEmployeeId)
      .set('page', this.currentPage)
      .set('size', this.pageSize);

    this.http.get(`${this.baseUrl}/notifications/logs`, { params }).subscribe({
      next: (res: any) => {
        const pageData = res.data;

        this.logs = pageData.content ?? [];
        this.totalPages = pageData.totalPages ?? 0;
        this.totalElements = pageData.totalElements ?? 0;

        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
        this.showMessage('Failed to load notification logs','error');
      },
    });
  }

  nextPage() {
    if (this.currentPage < this.totalPages - 1) {
      this.currentPage++;
      this.loadLogs();
    }
  }

  previousPage() {
    if (this.currentPage > 0) {
      this.currentPage--;
      this.loadLogs();
    }
  }

  getStatusClass(status: string) {
    switch (status) {
      case 'SENT':
        return 'status-sent';
      case 'FAILED':
        return 'status-failed';
      case 'PENDING':
        return 'status-pending';
      default:
        return '';
    }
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
