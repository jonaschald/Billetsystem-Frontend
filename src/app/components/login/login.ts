
import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { LoginService } from '../../services/login-service';
import { FormsModule } from '@angular/forms';

// Definerer login-komponenten
@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class LoginComponent {
  // Inject LoginService
  private LoginService = inject(LoginService);

  // Opretter forbindelse til Angular Router
  constructor(private router: Router) {}

  // Signal til at vise fejl ved forkert login
  readonly fejletLogin = signal<boolean>(false);

  brugernavn = '';
  kodeord = '';

  // Navigerer til administratorsiden
  goToAdmin() {
    this.router.navigate(['/admin']);
  }

  // Navigerer til billetkontrollørens side
  goToBilletkontrollor() {
    this.router.navigate(['/billetkontrollor']);
  }

  // Prøver at logge brugeren ind
  login() {
    this.LoginService.login(this.brugernavn, this.kodeord).subscribe({
      next: (result) => {
        localStorage.setItem('token', result.token);
        localStorage.setItem('navn', result.navn);
        localStorage.setItem('rolle', result.rolle);

        if (result.rolle == 'Administrator') {
          this.goToAdmin();
        } else if (result.rolle == 'BilletKontrollør') {
          this.goToBilletkontrollor();
        } else {
          this.router.navigate(['/forestillinger']);
        }
      },
      error: (error) => {
        this.fejletLogin.set(true);
        console.log('Login failed', error);
      },
    });
  }
}
