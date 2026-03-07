import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrls: ['./login.css']
})
export class Login {

  loginForm;

  constructor(private fb: FormBuilder,
              private router: Router) {

    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });
  }

  login() {

    if (this.loginForm.invalid) return;

    const { email,password } = this.loginForm.value;

    if (email === 'emp@test.com' && password == '123') {
      localStorage.setItem('role','employee');
      this.router.navigate(['/dashboard/employee']);
    }
    else if (email === 'sup@test.com' && password == '123') {
      localStorage.setItem('role','supervisor');
      this.router.navigate(['/dashboard/supervisor']);
    }
    else if (email === 'hr@test.com' && password == '123') {
      localStorage.setItem('role','hr');
      this.router.navigate(['/dashboard/hr']);
    }
    else if (email === 'dir@test.com' && password == '123') {
      localStorage.setItem('role','director');
      this.router.navigate(['/dashboard/director']);
    }
    else {
      alert('Invalid user');
    }
  }

}