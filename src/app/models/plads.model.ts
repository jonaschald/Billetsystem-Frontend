// Beskriver oplysningerne om en plads i teatersalen
export interface Plads {
  id: number;
  raekke: string;
  pladsNummer: number;
  omraade: string;
  begraensetUdsigt: boolean;
  priskategoriId: number;
  kategori: string;
  pris: number;
  farve: string;
  erSolgt: boolean;
}
