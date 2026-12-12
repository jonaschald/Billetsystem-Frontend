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
  // Giver adgang til login-servicen
  private LoginService = inject(LoginService);

  // Giver adgang til navigation mellem siderne
  constructor(private router: Router) {}

  // Signal til at vise fejl ved forkert login
  readonly fejletLogin = signal<boolean>(false);

  // Brugerens login oplysninger
  brugernavn = '';
  kodeord = '';

  // Navigerer til administratorsiden
  gaaTilAdmin() {
    this.router.navigate(['/admin']);
  }

  // Navigerer til billetkontrollørens side
  gaaTilBilletkontrollor() {
    this.router.navigate(['/forestillinger-billetkontrollor']);
  }

  // Prøver at logge brugeren ind
  login() {
    this.LoginService.login(this.brugernavn, this.kodeord).subscribe({
      next: (result) => {
        localStorage.setItem('token', result.token);
        localStorage.setItem('navn', result.navn);
        localStorage.setItem('rolle', result.rolle);

        if (result.rolle == 'Administrator') {
          this.gaaTilAdmin();
        } else if (result.rolle == 'BilletKontrollør') {
          this.gaaTilBilletkontrollor();
        } else {
          this.router.navigate(['/forestillinger']);
        }
      },
      error: (error) => {
        this.fejletLogin.set(true);
        console.log('Login mislykkedes', error);
      },
    });
  }
}
