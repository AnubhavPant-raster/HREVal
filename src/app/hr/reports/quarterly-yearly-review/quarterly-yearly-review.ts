import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';

@Component({
  selector: 'app-quarterly-yearly-review',
  imports: [CommonModule],
  templateUrl: './quarterly-yearly-review.html',
  styleUrl: './quarterly-yearly-review.css',
})
export class QuarterlyYearlyReview {
  employees: any[] = [];
  loading = false;
  message: string = '';
  messageType: 'success' | 'error' | '' = '';

  private baseUrl = 'http://localhost:8090/api/v1';

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.loadEmployees();
  }

  loadEmployees() {
    this.loading = true;

    this.http.get(`${this.baseUrl}/users/getAll`).subscribe({
      next: (res: any) => {
        const users = res.data ?? [];

        this.employees = users.filter((user: any) => user.role === 'EMPLOYEE');

        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
      },
    });
  }

  downloadPdf(employee: any) {
    this.http
      .get(
        `${this.baseUrl}/reports/download-pdf-quarterly-and-yearly-review?employeeId=${employee.id}`,
        {
          responseType: 'blob',
        },
      )
      .subscribe({
        next: (blob: Blob) => {
          const url = window.URL.createObjectURL(blob);

          const a = document.createElement('a');
          a.href = url;
          a.download = `${employee.username}_report.pdf`;
          a.click();

          window.URL.revokeObjectURL(url);
        },
        error: (err) => {
          console.error(err);

          if (err.error instanceof Blob) {
            err.error.text().then((text: string) => {
              try {
                const errorResponse = JSON.parse(text);

                this.showMessage(
                  `Cannot Download PDF: ${errorResponse.message}` || 'Failed to download PDF',
                  'error',
                );
              } catch {
                this.showMessage('Failed to download PDF', 'error');
              }
            });
          } else {
            this.showMessage(
              `Cannot Download PDF: ${err.error?.message}` || 'Failed to download PDF',
              'error',
            );
          }
        },
      });
  }

  downloadExcel(emp: any) {
    this.http
      .get(
        `${this.baseUrl}/reports/download-excel-quarterly-and-yearly-review?employeeId=${emp.id}`,
        {
          responseType: 'blob',
          observe: 'response',
        },
      )
      .subscribe({
        next: (response: any) => {
          const blob = new Blob([response.body], {
            type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          });

          const downloadURL = window.URL.createObjectURL(blob);

          const link = document.createElement('a');

          link.href = downloadURL;

          const contentDisposition = response.headers.get(
            'Content-Disposition',
          );

          let fileName = 'employee_report.xlsx';

          if (contentDisposition) {
            const match = contentDisposition.match(/filename="?(.+)"?/);

            if (match?.[1]) {
              fileName = match[1];
            }
          }

          link.download = fileName;

          link.click();

          window.URL.revokeObjectURL(downloadURL);
        },

        error: (err) => {
          console.error(err);

          if (err.error instanceof Blob) {
            err.error.text().then((text: string) => {
              try {
                const errorResponse = JSON.parse(text);

                this.showMessage(
                  `Cannot Download Excel: ${errorResponse.message}` || 'Failed to download excel',
                  'error',
                );
              } catch {
                this.showMessage('Failed to download excel', 'error');
              }
            });
          } else {
            this.showMessage(
              `Cannot Download Excel: ${err.error?.message}` || 'Failed to download excel',
              'error',
            );
          }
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
