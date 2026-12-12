import { inject, Service, signal } from '@angular/core';
import { environment } from '../../environments/environment';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Billetbestilling } from '../models/billetbestilling.models';

@Service()
export class BilletbestillingService
{
  private readonly apiUrl = `${environment.apiUrl}/billetbestilling`;

  private http = inject(HttpClient);

  private readonly billetbestilling = signal<Billetbestilling | null>(null);
  readonly readonlyBilletbestilling = this.billetbestilling.asReadonly();

  private readonly loading = signal(false);
  readonly readonlyLoading = this.loading.asReadonly();

  private readonly error = signal<string | null>(null);
  readonly readonlyError = this.error.asReadonly();

  // Henter oplysninger om den valgte opførelse
  // samt de tilhørende pladser i teatersalen
  hentBilletbestilling(id: number): void {
    this.loading.set(true);
    this.error.set(null);
    this.billetbestilling.set(null);

    this.http.get<Billetbestilling>(`${this.apiUrl}/${id}`).subscribe({
      next: (data) => {
        this.billetbestilling.set(data);
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.error.set(this.toMessage(err));
        this.loading.set(false);
      },
    });
  }

  // Returnerer en fejlbesked ud fra serverens statuskode
  private toMessage(err: HttpErrorResponse): string {
    if (err.status === 0) {
      return 'Fejl: Kunne ikke forbinde til serveren.';
    }

    if (err.status === 404) {
      return 'Opførelsen findes ikke.';
    }

    if (err.status >= 500) {
      return 'Serverfejl. Prøv igen senere.';
    }

    return `Der opstod en ukendt fejl (${err.status}).`;
  }
}
