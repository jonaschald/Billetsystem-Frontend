import {Component, inject, signal} from '@angular/core';
import {HttpService} from '../../services/http-service';
import {FormsModule} from '@angular/forms';
import {Router} from '@angular/router';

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

  private HttpService = inject(HttpService);

  constructor(private Router: Router) {}

  readonly failedLogin = signal<boolean>(false);

  username: string = '';
  password: string = '';

  login() {
    this.HttpService.login(this.username, this.password).subscribe({
      next: data => {
        localStorage.setItem('token', data.token);
        localStorage.setItem('navn', data.navn);
        localStorage.setItem('rolle', data.rolle);

        this.Router.navigate(['/forestillinger']);
      },
      error: err => {
        this.failedLogin.set(true);
        console.log('Login failed:', err);
      }
    })
  }

}
