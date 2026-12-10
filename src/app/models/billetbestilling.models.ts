import { Plads } from './plads.model';

export interface Billetbestilling {
  opfoerelseId: number;
  forestillingId: number;
  titel: string;
  dato: string;
  tid: string;
  teatersalId: number;
  teatersal: string;
  kapacitet: number;
  antalLedigePladser: number;
  pladser: Plads[];
}
