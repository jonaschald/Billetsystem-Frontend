import { inject, Injectable, signal } from '@angular/core';
import { environment } from '../../environments/environment';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';

// Beskriver en valgt plads
export interface BestiltPlads {
  id: number;
  raekke: number;
  pladsNummer: number;
  kategori: 'A' | 'B' | 'C';
  omraade: 'Parket' | 'Balkon';
}

// Indeholder oplysninger om bestillingen
export interface BestillingsData {
  opfoerelseId: number;
  voksenBilletter: number;
  boerneBilletter: number;
  valgtePladser: BestiltPlads[];
  samletPris: number;

  // Kundens oplysninger
  kundeNavn?: string;
  kundeEmail?: string;
  kundeTelefon?: string;

  // Bestillingsnummer
  bestillingsId?: number;
  bestillingsNummer?: string;
}

// Oplysninger der sendes til backenden
export interface OpretBestilling{
  opfoerelseId: number;
  kundeNavn: string;
  kundeEmail: string;
  kundeTelefon: string | null;
  voksenBilletter: number;
  boerneBilletter: number;
  pladsIds: number[];
}

// Oplysniner der modtages fra backenden
export interface BestillingsSvar {
  id: number;
  opfoerelseId: number;
  bestillingsDato: string;
  totalPris: number;
}

@Injectable({
  providedIn: 'root',
})
export class BestillingsService {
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

  // Kontrollerer om der findes en bestilling
  harBestilling(): boolean {
    return this.bestillingsData !== null;
  }

  // Rydder bestillingen
  rydBestilling(): void {
    this.bestillingsData = null;
  }

  // Sender bestilling til backend
  opretBestilling(data: OpretBestilling) {
    return this.http.post<BestillingsSvar>(this.apiUrl, data);
  }

  // Opretter bestilling i databasen
  gemBestillingIDatabase (data: OpretBestilling, onSuccess:(bestilling: BestillingsSvar) => void) {
    if(this.loading()) return;

    this.loading.set(true);
    this.error.set(null);

    this.opretBestilling(data).subscribe({
      next: bestilling => {
        this.loading.set(false);
        onSuccess(bestilling);
      },

      error: (err: HttpErrorResponse) => {
        this.error.set(this.toMessage(err));
        this.loading.set(false);
      }
    });
  }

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
