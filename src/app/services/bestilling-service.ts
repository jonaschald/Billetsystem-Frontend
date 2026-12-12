import { inject, Service, signal } from '@angular/core';
import { environment } from '../../environments/environment';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { BestillingsData } from '../models/bestillings-data.model';
import { OpretBestilling } from '../models/opret-bestilling.model';
import { BestillingsSvar } from '../models/bestillings-svar.model';

@Service()
export class BestillingService
{
  private readonly apiUrl = `${environment.apiUrl}/bestillinger`;

  private http = inject(HttpClient);

  private readonly loading = signal(false);
  readonly readonlyLoading = this.loading.asReadonly();

  private readonly error = signal<string | null>(null);
  readonly readonlyError = this.error.asReadonly();

  // Gemmer bestillingen midlertidigt
  private bestillingsData: BestillingsData | null = null;

  // Gemmer oplysninger om bestillingen
  gemBestilling(data: BestillingsData): void {
    this.bestillingsData = data;
  }

  // Henter oplysninger om bestillingen
  hentBestilling(): BestillingsData | null {
    return this.bestillingsData;
  }

  // Sender bestilling til backend
  opretBestilling(data: OpretBestilling) {
    return this.http.post<BestillingsSvar>(this.apiUrl, data);
  }

  // Opretter bestilling i databasen
  gemBestillingIDatabase(data: OpretBestilling, vedSuccess: (bestilling: BestillingsSvar) => void) {
    if (this.loading()) return;

    this.loading.set(true);
    this.error.set(null);

    this.opretBestilling(data).subscribe({
      next: (bestilling) => {
        this.loading.set(false);
        vedSuccess(bestilling);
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
      return 'Forestillingen findes ikke.';
    }

    if (err.status >= 500) {
      return 'Serverfejl. Prøv igen senere.';
    }

    return `Der opstod en ukendt fejl (${err.status}).`;
  }
}
