import { Injectable } from '@angular/core';

// Beskriver en valgt plads
export interface BestiltPlads {
  raekke: number;
  pladsNummer: number;
  kategori: 'A' | 'B' | 'C';
  omraade: 'Parket' | 'Balkon';
}

// Indeholder oplysninger om bestillingen
export interface BestillingsData {
  opfoerelseId: number;
  voksenBilleter: number;
  boerneBilletter: number;
  valgtePladser: BestiltPlads[];
  samletPris: number;

  // Kundens oplysninger
  kundeNavn?: string;
  kundeEmail?: string;
  kundeTelefon?: string;

  // Midlertidigt bestillingsnummer
  bestillingsNummer?: string;
}

@Injectable({
  providedIn: 'root',
})

export class BestillingsService {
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
}
