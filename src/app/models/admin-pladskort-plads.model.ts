// Beskriver en plads på pladskortet
export interface AdminPladskortPlads {
  id: number;
  raekke: string;
  pladsNummer: number;
  kategori: 'A' | 'B' | 'C';
  omraade: 'store-sal' | 'balkon';
  begraensetUdsigt: boolean;
}
