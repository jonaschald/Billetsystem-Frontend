import { Opfoerelse } from './opfoerelse.model';

// Beskriver oplysningerne om en forestilling
export interface Forestilling {
  id: number;
  titel: string;
  teatersalId?: number;
  kortBeskrivelse?: string;
  beskrivelse?: string;
  salgsType?: number;
  billedeUrl: string;
  opfoerelser?: Opfoerelse[];
}
