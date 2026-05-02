import { Injectable, signal } from '@angular/core';
import {
  Firestore,
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  collectionData,
  Timestamp,
  query,
  orderBy
} from '@angular/fire/firestore';
import { FirebaseError } from 'firebase/app';
import { Subscription } from 'rxjs';
import { Locataire, LocataireFormData } from '../../../models/locataire.model';
import { AuthService } from '../../../core/services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class LocataireService {
  private authSubscription?: Subscription;
  private locatairesSubscription?: Subscription;
  private currentUserId: string | null = null;

  locataires = signal<Locataire[]>([]);
  loading = signal<boolean>(true);
  error = signal<string | null>(null);

  constructor(
    private firestore: Firestore,
    private authService: AuthService
  ) {
    this.bindToCurrentUser();
  }

  private bindToCurrentUser(): void {
    this.authSubscription = this.authService.user$.subscribe(user => {
      this.currentUserId = user?.uid ?? null;
      this.clearLocatairesSubscription();

      if (!this.currentUserId) {
        this.locataires.set([]);
        this.loading.set(false);
        this.error.set(null);
        return;
      }

      this.loadLocataires(this.currentUserId);
    });
  }

  private loadLocataires(userId: string): void {
    this.loading.set(true);
    this.error.set(null);

    const locatairesCollection = collection(this.firestore, `users/${userId}/locataires`);
    const q = query(locatairesCollection, orderBy('createdAt', 'desc'));

    this.locatairesSubscription = collectionData(q, { idField: 'id' }).subscribe({
      next: (data) => {
        this.locataires.set(
          (data as Partial<Locataire>[]).map(locataire => ({
            nom: '',
            loyer: 0,
            datePaiement: new Date(),
            etatLieuxUrl: '',
            telephone: '',
            notes: '',
            createdAt: new Date(),
            updatedAt: new Date(),
            ...locataire
          })) as Locataire[]
        );
        this.loading.set(false);
        this.error.set(null);
      },
      error: (err) => {
        console.error('Error loading locataires:', err);
        this.error.set(this.getFirestoreErrorMessage(err));
        this.loading.set(false);
      }
    });
  }

  private clearLocatairesSubscription(): void {
    this.locatairesSubscription?.unsubscribe();
    this.locatairesSubscription = undefined;
  }

  private getCurrentUserId(): string {
    if (!this.currentUserId) {
      throw new Error('Utilisateur non authentifié');
    }

    return this.currentUserId;
  }

  private getFirestoreErrorMessage(error: unknown): string {
    if (!(error instanceof FirebaseError)) {
      return 'Erreur lors du chargement des locataires';
    }

    switch (error.code) {
      case 'permission-denied':
        return 'Accès refusé à vos données locataires.';
      case 'unavailable':
        return 'Le service est momentanément indisponible.';
      default:
        return 'Erreur lors du chargement des locataires';
    }
  }

  reloadLocataires(): void {
    if (!this.currentUserId) {
      return;
    }

    this.clearLocatairesSubscription();
    this.loadLocataires(this.currentUserId);
  }

  async addLocataire(formData: LocataireFormData): Promise<void> {
    try {
      const userId = this.getCurrentUserId();
      this.loading.set(true);
      this.error.set(null);

      const locataire = {
        ...formData,
        etatLieuxUrl: formData.etatLieuxUrl.trim(),
        notes: formData.notes.trim(),
        datePaiement: Timestamp.fromDate(formData.datePaiement),
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now()
      };

      await addDoc(collection(this.firestore, `users/${userId}/locataires`), locataire);
    } catch (err) {
      console.error('Error adding locataire:', err);
      this.error.set('Erreur lors de l\'ajout du locataire');
      throw err;
    } finally {
      this.loading.set(false);
    }
  }

  async updateLocataire(id: string, formData: LocataireFormData): Promise<void> {
    try {
      const userId = this.getCurrentUserId();
      this.loading.set(true);
      this.error.set(null);

      const locataireRef = doc(this.firestore, `users/${userId}/locataires/${id}`);
      const updateData = {
        ...formData,
        etatLieuxUrl: formData.etatLieuxUrl.trim(),
        notes: formData.notes.trim(),
        datePaiement: Timestamp.fromDate(formData.datePaiement),
        updatedAt: Timestamp.now()
      };

      await updateDoc(locataireRef, updateData);
    } catch (err) {
      console.error('Error updating locataire:', err);
      this.error.set('Erreur lors de la mise à jour du locataire');
      throw err;
    } finally {
      this.loading.set(false);
    }
  }

  async deleteLocataire(id: string): Promise<void> {
    try {
      const userId = this.getCurrentUserId();
      this.loading.set(true);
      this.error.set(null);

      const locataireRef = doc(this.firestore, `users/${userId}/locataires/${id}`);
      await deleteDoc(locataireRef);
    } catch (err) {
      console.error('Error deleting locataire:', err);
      this.error.set('Erreur lors de la suppression du locataire');
      throw err;
    } finally {
      this.loading.set(false);
    }
  }

  getLocataireById(id: string): Locataire | undefined {
    return this.locataires().find(l => l.id === id);
  }
}
