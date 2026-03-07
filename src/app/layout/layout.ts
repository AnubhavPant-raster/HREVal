import { Component, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';

@Component({
  selector: 'app-layout',
  imports: [CommonModule, RouterModule],
  templateUrl: './layout.html',
  styleUrl: './layout.css',
})
export class Layout {
  role: string | null = '';

  // selectedSection: string = 'kra';

  constructor(private router: Router) {}

  ngOnInit() {
    this.role = localStorage.getItem('role');
    console.log('role is:',this.role);
    
  }

  logout() {
    localStorage.removeItem('role');
    window.location.href = '/';
  }

  // selectSection(section: string) {
  //   this.selectedSection = section;
  // }

  navigateToUser() {
    alert('button clicked');
    this.router.navigate(['']);
  }

  showProfileModal = false;

  openProfileModal() {
    this.showProfileModal = true;
  }

  closeProfileModal() {
    this.showProfileModal = false;
  }
}
