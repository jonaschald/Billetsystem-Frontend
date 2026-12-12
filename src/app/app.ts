import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

// Applikationens hovedkomponent
@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {}
