import { Opfoerelse } from './opfoerelse.model';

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
