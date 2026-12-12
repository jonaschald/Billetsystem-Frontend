import { inject, Service, signal } from '@angular/core';
import { environment } from '../../environments/environment';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Opsummering } from '../models/opsummering.model';

@Service()
export class OpsummeringService {
  private readonly apiUrl = `${environment.apiUrl}/opsummering`;

  private http = inject(HttpClient);

  private readonly opsummering = signal<Opsummering | null>(null);
  readonly readonlyOpsummering = this.opsummering.asReadonly();

  private readonly loading = signal(false);
  readonly readonlyLoading = this.loading.asReadonly();

  private readonly error = signal<string | null>(null);
  readonly readonlyError = this.error.asReadonly();

  // Henter oplysninger om forestillingen til opsummeringssiden
  hentOpsummering(id: number): void {
    this.loading.set(true);
    this.error.set(null);
    this.opsummering.set(null);

    this.http.get<Opsummering>(`${this.apiUrl}/${id}`).subscribe({
      next: (data) => {
        this.opsummering.set(data);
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
