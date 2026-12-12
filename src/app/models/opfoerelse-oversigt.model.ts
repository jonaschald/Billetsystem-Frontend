// Beskriver oplysningerne om en opførelse i opførelsesoversigten
export interface OpfoerelseOversigt {
  id: number;
  forestillingId: number;
  forestillingTitel: string;
  dato: string;
  tid: string;
  status: string;
}
