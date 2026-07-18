import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { AfterViewInit, Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterOutlet } from '@angular/router';
import { Chart } from 'chart.js/auto';

@Component({
  selector: 'app-director',
  imports: [RouterOutlet],
  templateUrl: './director.html',
  styleUrl: './director.css',
})
export class Director {
  
}
