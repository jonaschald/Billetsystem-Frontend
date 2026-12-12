// Beskriver en valgt plads
export interface BestiltPlads {
  id: number;
  raekke: number;
  pladsNummer: number;
  kategori: 'A' | 'B' | 'C';
  omraade: 'Parket' | 'Balkon';
}
