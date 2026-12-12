import {inject, Service} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {environment} from '../../environments/environment';

// Beskriver svaret fra backenden ved login
export interface LoginResponse {
  token: string;
  navn: string;
  rolle: string;
}

@Service()
export class LoginService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/auth/login`;

  // Sender brugerens loginoplysninger til backenden
  login(navnEllerEmail: string, kodeord: string) {
    return this.http.post<LoginResponse>(`${environment.apiUrl}/auth/login`, {
      usernameOrEmail: navnEllerEmail,
      password: kodeord,
    });
  }
}
