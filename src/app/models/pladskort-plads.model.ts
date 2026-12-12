// Beskriver en plads i teatersalen
export interface PladskortPlads {
  id: number;
  raekke: number;
  pladsNummer: number;
  kategori: 'A' | 'B' | 'C';
  solgt: boolean;
  erValgt: boolean;
  omraade: 'Parket' | 'Balkon';
  pris: number;
  farve: string;
  begraensetUdsigt: boolean;
}
