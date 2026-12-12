import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { LoginService } from '../../services/login-service';
import { FormsModule } from '@angular/forms';

// Definerer login-komponenten
@Component({
  selector: 'app-login',
  imports: [FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  // Giver adgang til login-servicen
  private loginService = inject(LoginService);

  // Giver adgang til navigation mellem siderne
  private router = inject(Router);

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
    this.loginService.login(this.brugernavn, this.kodeord).subscribe({
      next: (resultat) => {
        localStorage.setItem('token', resultat.token);
        localStorage.setItem('navn', resultat.navn);
        localStorage.setItem('rolle', resultat.rolle);

        if (resultat.rolle === 'Administrator') {
          this.gaaTilAdmin();
        } else if (resultat.rolle === 'BilletKontrollør') {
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
