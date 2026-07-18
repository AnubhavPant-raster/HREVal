import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-magic-login-error',
  imports: [],
  templateUrl: './magic-login-error.html',
  styleUrl: './magic-login-error.css',
})
export class MagicLoginError {

  constructor(private router:Router){}

  goBackToLogin(){
    this.router.navigate(["/"]);
  }

}
