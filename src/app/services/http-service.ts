import {inject, Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {environment} from '../../environments/environment';
import {ILoginResponse} from '../models/ILoginResponse';

@Injectable({
  providedIn: 'root'
})
export class HttpService {
  private http = inject(HttpClient)
  private apiUrl = environment.apiUrl;

  login(navnEllerEmail: string, kodeord: string) {
    return this.http.post<ILoginResponse>(`${this.apiUrl}/auth/login`, {
      usernameOrEmail: navnEllerEmail,
      password: kodeord
    });
  }
}
