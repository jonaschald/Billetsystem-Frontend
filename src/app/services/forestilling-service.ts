import { inject, Service, signal } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Forestilling } from '../models/forestilling.model';
import { OpretForestilling } from '../models/opret-forestilling.model';
import { Plads } from '../models/plads.model';

@Service()
class ForestillingService {
  private readonly apiUrl = `${environment.apiUrl}/Forestillinger`;

  private http = inject(HttpClient);

  private readonly forestillinger = signal<Forestilling[]>([]);
  readonly readonlyForestillinger = this.forestillinger.asReadonly();

  private readonly forestillingDetaljer = signal<Forestilling | null>(null);
  readonly readonlyForestillingDetaljer = this.forestillingDetaljer.asReadonly();

  private readonly loading = signal(false);
  readonly readonlyLoading = this.loading.asReadonly();

  private readonly error = signal<string | null>(null);
  readonly readonlyError = this.error.asReadonly();

  // Henter alle offentlige forestillinger
  hentAlleOffentligeForestillinger(): void {
    this.loading.set(true);
    this.error.set(null);
    this.forestillinger.set([]);

    this.http.get<Forestilling[]>(this.apiUrl).subscribe({
      next: (data) => {
        this.forestillinger.set(data);
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.error.set(this.toMessage(err));
        this.loading.set(false);
      },
    });
  }

  // Henter både offentlige og inviterede forestillinger
  loadAlleForestillinger(): void {
    this.loading.set(true);
    this.error.set(null);
    this.forestillinger.set([]);

    this.http.get<Forestilling[]>(`${this.apiUrl}/alle`).subscribe({
      next: (data) => {
        this.forestillinger.set(data);
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.error.set(this.toMessage(err));
        this.loading.set(false);
      },
    });
  }

  // Henter detaljer og tilhørende opførelser for den valgte forestilling
  hentDetaljer(id: number): void {
    this.loading.set(true);
    this.error.set(null);
    this.forestillingDetaljer.set(null);

    this.http.get<Forestilling>(`${this.apiUrl}/${id}`).subscribe({
      next: (data) => {
        this.forestillingDetaljer.set(data);
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.error.set(this.toMessage(err));
        this.loading.set(false);
      },
    });
  }

  // Henter pladserne i den valgte teatersal
  hentPladser(teatersalId: number) {
    return this.http.get<Plads[]>(`${this.apiUrl}/teatersal/${teatersalId}/pladser`);
  }

  // Sender oplysninger om den nye forestilling til backenden
  opretForestilling(forestilling: OpretForestilling) {
    return this.http.post<number>(this.apiUrl, forestilling);
  }

  // Returnerer en fejlbesked ud fra serverens statuskode
  private toMessage(err: HttpErrorResponse): string {
    if (err.status === 0) {
      return 'Fejl: Kunne ikke forbinde til serveren.';
    }

    if (err.status === 404) {
      return 'Forestillingen findes ikke.';
    }

    if (err.status >= 500) {
      return 'Serverfejl. Prøv igen senere.';
    }

    return `Der opstod en ukendt fejl (${err.status}).`;
  }
}

export default ForestillingService;
