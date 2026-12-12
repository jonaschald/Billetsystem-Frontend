import {inject, Service} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {environment} from '../../environments/environment';
import { LoginSvar } from '../models/login-svar.model';

@Service()
export class LoginService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/auth/login`;

  // Sender brugerens login oplysninger til backenden
  login(navnEllerEmail: string, kodeord: string) {
    return this.http.post<LoginSvar>(`${environment.apiUrl}/auth/login`, {
      navnEllerEmail: navnEllerEmail,
      kodeord: kodeord,
    });
  }
}
