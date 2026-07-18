import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-hr',
  standalone:true,
  imports: [FormsModule, CommonModule,RouterOutlet],
  templateUrl: './hr.html',
  styleUrl: './hr.css',
})
export class Hr {
  
}
