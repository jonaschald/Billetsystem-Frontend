// Oplysniner der modtages fra backenden
export interface BestillingsSvar {
  id: number;
  opfoerelseId: number;
  bestillingsDato: string;
  totalPris: number;
}
