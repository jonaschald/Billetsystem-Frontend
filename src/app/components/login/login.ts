import {Component, inject, signal} from '@angular/core';
import { Router } from '@angular/router';
import {LoginService} from '../../services/login-service';
import {FormsModule} from '@angular/forms';

// Definerer login-komponenten
@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    FormsModule
  ],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class LoginComponent {
  // Inject LoginService
  private LoginService = inject(LoginService)

  // Opretter forbindelse til Angular Router for at navigere mellem sider
  constructor(private router: Router) {}

  // Signal til at give fejl når en bruger har indtastet de forkerte oplysninger
  readonly failedLogin = signal<boolean>(false);

  username = '';
  password = '';

  // Navigerer til administratorsiden
  goToAdmin() {
    this.router.navigate(['/admin']);
  }

  // Prøver at logge brugeren ind
  login() {
    this.LoginService.login(this.username, this.password).subscribe({
      next: result => {
        localStorage.setItem('token', result.token);
        localStorage.setItem('navn', result.navn);
        localStorage.setItem('rolle', result.rolle)

        if (result.rolle == "Administrator") {
          this.goToAdmin()
        } else {
          this.router.navigate(['/forestillinger']);
        }
      },
      error: error => {
        this.failedLogin.set(true);
        console.log("Login failed", error)
      }
    })
  }
}
