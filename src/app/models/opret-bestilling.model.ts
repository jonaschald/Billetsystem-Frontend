// Oplysninger der sendes til backenden
export interface OpretBestilling {
  opfoerelseId: number;
  kundeNavn: string;
  kundeEmail: string;
  kundeTelefon: string | null;
  voksenBilletter: number;
  boerneBilletter: number;
  pladsIds: number[];
}
