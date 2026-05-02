import { Timestamp } from '@angular/fire/firestore';

export interface Locataire {
  id?: string;
  nom: string;
  loyer: number;
  datePaiement: Timestamp | Date;
  etatLieuxUrl: string;
  telephone: string;
   notes: string;
  createdAt: Timestamp | Date;
  updatedAt: Timestamp | Date;
}

export interface LocataireFormData {
  nom: string;
  loyer: number;
  datePaiement: Date;
  etatLieuxUrl: string;
  telephone: string;
   notes: string;
}
