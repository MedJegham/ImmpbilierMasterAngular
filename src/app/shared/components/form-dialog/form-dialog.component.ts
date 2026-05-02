import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Locataire, LocataireFormData } from '../../../models/locataire.model';

export interface FormDialogData {
  locataire?: Locataire;
}

@Component({
  selector: 'app-form-dialog',
  templateUrl: './form-dialog.component.html',
  styleUrls: ['./form-dialog.component.scss'],
  standalone: false
})
export class FormDialogComponent {
  loading = false;

  constructor(
    public dialogRef: MatDialogRef<FormDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: FormDialogData
  ) {}

  get dialogTitle(): string {
    return this.data.locataire ? 'Modifier la fiche locataire' : 'Ajouter un nouveau locataire';
  }

  get dialogSubtitle(): string {
    return this.data.locataire
      ? 'Ajustez rapidement les informations utiles sans quitter le tableau de bord.'
      : 'Créez une fiche complète avec téléphone tunisien, date de paiement et notes internes.';
  }

  onSubmit(formData: LocataireFormData): void {
    this.dialogRef.close(formData);
  }

  onCancel(): void {
    this.dialogRef.close();
  }
}
