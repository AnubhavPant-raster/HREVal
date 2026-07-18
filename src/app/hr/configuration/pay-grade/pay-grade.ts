import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-pay-grade',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './pay-grade.html',
  styleUrl: './pay-grade.css',
})
export class PayGrade {
  private baseUrl = 'http://localhost:8090/api/v1';

  message: string = '';
  messageType: 'success' | 'error' | '' = '';

  designations: any[] = [];

  payGrade = {
    designationId: null as number | null,
    gradeCode: '',
    gradeName: '',
    minimumCtc: null as number | null,
    maximumCtc: null as number | null,
    description: '',
    isActive: true,
  };

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.loadDesignations();
  }

  loadDesignations() {
    this.http.get(`${this.baseUrl}/organization/designations`).subscribe({
      next: (res: any) => {
        this.designations = res.data ?? res;

        console.log('Designations:', this.designations);
      },

      error: (err) => {
        console.error('Failed to load designations', err);

        this.showMessage(
          err.error?.message || 'Failed to load designations',
          'error',
        );
      },
    });
  }

  savePayGrade() {
    if (!this.payGrade.designationId) {
      this.showMessage('Please select Grade Name', 'error');
      return;
    }

    if (!this.payGrade.gradeCode.trim()) {
      this.showMessage('Please enter Grade Code', 'error');
      return;
    }

    if (
      this.payGrade.minimumCtc === null ||
      this.payGrade.maximumCtc === null
    ) {
      this.showMessage('Please enter minimum and maximum CTC', 'error');
      return;
    }

    if (this.payGrade.minimumCtc < 0 || this.payGrade.maximumCtc < 0) {
      this.showMessage('CTC cannot be negative', 'error');
      return;
    }

    if (this.payGrade.maximumCtc < this.payGrade.minimumCtc) {
      this.showMessage('Maximum CTC cannot be less than Minimum CTC', 'error');
      return;
    }

    if (!this.payGrade.description.trim()) {
      this.showMessage('Please enter description', 'error');
      return;
    }

    const designation = this.designations.find(
      (d: any) => d.id === this.payGrade.designationId,
    );

    const payload = {
      designationId: this.payGrade.designationId,
      gradeName: designation?.roleName ?? '',
      gradeCode: this.payGrade.gradeCode.trim(),
      minimumCtc: this.payGrade.minimumCtc,
      maximumCtc: this.payGrade.maximumCtc,
      description: this.payGrade.description.trim(),
      isActive: this.payGrade.isActive,
    };

    console.log('PAY GRADE PAYLOAD:', payload);

    this.http.post(`${this.baseUrl}/payGrades/save`, payload).subscribe({
      next: (res: any) => {
        this.showMessage(
          res.message || 'Pay Grade added successfully',
          'success',
        );

        this.resetForm();
      },

      error: (err) => {
        console.error('Failed to save pay grade', err);

        this.showMessage(
          err.error?.message || 'Failed to save Pay Grade',
          'error',
        );
      },
    });
  }

  resetForm() {
    this.payGrade = {
      designationId: null,
      gradeCode: '',
      gradeName: '',
      minimumCtc: null,
      maximumCtc: null,
      description: '',
      isActive: true,
    };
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
