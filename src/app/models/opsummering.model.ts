// Beskriver oplysningerne om en opførelse til opsummering af billetbestillingen
export interface Opsummering {
  opfoerelseId: number;
  titel: string;
  dato: string;
  tid: string;
  teatersal: string;
}
