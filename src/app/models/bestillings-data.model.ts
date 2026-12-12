import { BestiltPlads } from './bestilt-plads.model';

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
