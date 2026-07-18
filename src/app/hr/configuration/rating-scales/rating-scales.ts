import { Component } from '@angular/core';
import { GradingService } from '../../../services/grading.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-rating-scales',
  imports: [FormsModule, CommonModule],
  templateUrl: './rating-scales.html',
  styleUrl: './rating-scales.css',
})
export class RatingScales {
  lowerLimit: number | null = null;
  upperLimit: number | null = null;
  grade: string = '';
  description: string = '';
  message: string = '';
  messageType: 'success' | 'error' | '' = '';

  gradings: any[] = [];

  constructor(private service: GradingService) {}

  ngOnInit() {
    this.load();
  }

  load() {
    this.service.getAll().subscribe((res: any) => {
      this.gradings = res;
    });
  }

  save() {
    // if (!this.lowerLimit || !this.upperLimit || !this.grade) {
    //   alert('Fill required fields');
    //   return;
    // }

    const payload = {
      lowerLimit: this.lowerLimit,
      upperLimit: this.upperLimit,
      grade: this.grade,
      description: this.description,
      isActive: true,
    };

    this.service.create(payload).subscribe({
      next: () => {
        this.showMessage('Saved','success');
        this.reset();
        this.load();
      },
      error: (err) => {
        this.showMessage(err.error?.message || 'Error','error');
      },
    });
  }

  validateCoverage() {
    this.service.validate().subscribe({
      next: () => this.showMessage('Coverage is valid (0-100)','success'),
      error: (err) => this.showMessage(err.error?.message,'error'),
    });
  }

  reset() {
    this.lowerLimit = null;
    this.upperLimit = null;
    this.grade = '';
    this.description = '';
  }

  getGradeClass(grade: string) {
    if (!grade) return 'grade-default';

    grade = grade.toUpperCase();

    if (grade.includes('A')) return 'grade-a';
    if (grade.includes('B')) return 'grade-b';
    if (grade.includes('C')) return 'grade-c';
    if (grade.includes('D')) return 'grade-d';

    return 'grade-default';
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
