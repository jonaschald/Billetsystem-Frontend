import {inject, Injectable, Service} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {environment} from '../../environments/environment';

// Respons interface
export interface LoginResponse {
  token: string;
  navn: string;
  rolle: string;
}

@Injectable({
  providedIn: 'root'
})
export class LoginService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/auth/login`;

  // Prøv at logge ind
  login(navnEllerEmail: string, password: string) {
    return this.http.post<LoginResponse>(`${environment.apiUrl}/auth/login`, {
      usernameOrEmail: navnEllerEmail,
      password: password,
    })
  }
}
