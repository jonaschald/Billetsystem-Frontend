import { Component } from '@angular/core';
import { Router } from '@angular/router';

// Definerer login-komponenten
@Component({
  selector: 'app-login',
  standalone: true,
  imports: [],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class LoginComponent {
  // Opretter forbindelse til Angular Router for at navigere mellem sider
  constructor(private router: Router) {}

  // Navigerer til administratorsiden
  goToAdmin() {
    this.router.navigate(['/admin']);
  }
}
