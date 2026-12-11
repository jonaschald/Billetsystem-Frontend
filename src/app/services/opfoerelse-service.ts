import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { OpretOpfoerelse } from '../models/opret-opfoerelse.model';
import { OpfoerelseOversigt } from '../models/opfoerelse-oversigt.model';
import { Forestilling } from '../models/forestilling.model';

@Injectable({
  providedIn: 'root',
})
export default class OpfoerelseService {
  private readonly apiUrl = `${environment.apiUrl}/Opfoerelser`;

  private http = inject(HttpClient);

  // Henter alle forestillinger
  hentForestillinger() {
    return this.http.get<Forestilling[]>(`${this.apiUrl}/forestillinger`);
  }

  // Henter alle opførelser
  hentOpfoerelser() {
    return this.http.get<OpfoerelseOversigt[]>(this.apiUrl);
  }

  // Sender oplysninger om den nye opførelse til backenden
  opretOpfoerelse(opfoerelse: OpretOpfoerelse) {
    return this.http.post<number>(this.apiUrl, opfoerelse);
  }
}
