import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-magic-reset-error',
  imports: [],
  templateUrl: './magic-reset-error.html',
  styleUrl: './magic-reset-error.css',
})
export class MagicResetError {
  constructor(private router: Router) {}

  goBackToLogin() {
    this.router.navigate(['/']);
  }
}
