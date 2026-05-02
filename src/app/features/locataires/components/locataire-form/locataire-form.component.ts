import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Locataire, LocataireFormData } from '../../../../models/locataire.model';
import {
  TUNISIA_PHONE_PREFIX,
  buildTunisiaPhoneNumber,
  formatTunisiaPhone,
  normalizeTunisiaLocalPhone,
  toDate
} from '../../utils/locataire.utils';

@Component({
  selector: 'app-locataire-form',
  templateUrl: './locataire-form.component.html',
  styleUrls: ['./locataire-form.component.scss'],
  standalone: false
})
export class LocataireFormComponent implements OnInit {
  @Input() locataire?: Locataire;
  @Input() loading = false;
  @Output() submitForm = new EventEmitter<LocataireFormData>();
  @Output() cancel = new EventEmitter<void>();

  readonly phonePrefix = TUNISIA_PHONE_PREFIX;

  form!: FormGroup;
  isEditMode = false;

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.isEditMode = !!this.locataire;
    this.initForm();
  }

  private initForm(): void {
    const datePaiement = this.locataire?.datePaiement
      ? toDate(this.locataire.datePaiement)
      : new Date();

    this.form = this.fb.group({
      nom: [this.locataire?.nom || '', [Validators.required, Validators.minLength(2)]],
      loyer: [
        this.locataire?.loyer || '',
        [Validators.required, Validators.min(0), Validators.pattern(/^\d+(\.\d{1,2})?$/)]
      ],
      datePaiement: [datePaiement, Validators.required],
      etatLieuxUrl: [
        this.locataire?.etatLieuxUrl || '',
        [Validators.pattern(/^https?:\/\/.+/)]
      ],
      telephone: [
        normalizeTunisiaLocalPhone(this.locataire?.telephone || ''),
        [Validators.required, Validators.pattern(/^\d{8}$/)]
      ],
      notes: [this.locataire?.notes || '', [Validators.maxLength(500)]]
    });
  }

  onSubmit(): void {
    if (this.form.valid) {
      const formValue = this.form.getRawValue();

      this.submitForm.emit({
        nom: this.normalizeWhitespace(formValue.nom),
        loyer: Number(formValue.loyer),
        datePaiement: formValue.datePaiement,
        etatLieuxUrl: this.normalizeWhitespace(formValue.etatLieuxUrl),
        telephone: buildTunisiaPhoneNumber(formValue.telephone),
        notes: this.normalizeWhitespace(formValue.notes)
      });
    } else {
      this.form.markAllAsTouched();
    }
  }

  onCancel(): void {
    this.cancel.emit();
  }

  onPhoneInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const digitsOnly = normalizeTunisiaLocalPhone(input.value);
    this.form.get('telephone')?.setValue(digitsOnly, { emitEvent: false });
    input.value = digitsOnly;
  }

  applyDatePreset(preset: 'today' | 'week' | 'monthEnd'): void {
    const today = new Date();
    let nextDate = new Date(today);

    if (preset === 'week') {
      nextDate.setDate(today.getDate() + 7);
    }

    if (preset === 'monthEnd') {
      nextDate = new Date(today.getFullYear(), today.getMonth() + 1, 0);
    }

    this.form.get('datePaiement')?.setValue(nextDate);
    this.form.get('datePaiement')?.markAsDirty();
  }

  clearDocumentUrl(): void {
    this.form.get('etatLieuxUrl')?.setValue('');
    this.form.get('etatLieuxUrl')?.markAsDirty();
  }

  get formattedPhonePreview(): string {
    return formatTunisiaPhone(buildTunisiaPhoneNumber(this.form?.get('telephone')?.value || ''));
  }

  get formattedDatePreview(): string {
    const value = this.form?.get('datePaiement')?.value;

    if (!value) {
      return 'Choisissez une date de paiement';
    }

    return toDate(value).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  }

  get notesRemainingCharacters(): number {
    return 500 - ((this.form?.get('notes')?.value || '').length);
  }

  formatCurrency(amount: number | string): string {
    const parsed = Number(amount || 0);

    return new Intl.NumberFormat('fr-TN', {
      style: 'currency',
      currency: 'TND',
      maximumFractionDigits: 0
    }).format(Number.isFinite(parsed) ? parsed : 0);
  }

  getErrorMessage(fieldName: string): string {
    const control = this.form.get(fieldName);
    if (!control || !control.errors || !control.touched) {
      return '';
    }

    if (control.errors['required']) {
      return 'Ce champ est requis';
    }

    if (control.errors['minlength']) {
      return `Minimum ${control.errors['minlength'].requiredLength} caractères`;
    }

    if (control.errors['min']) {
      return 'Le montant doit être positif';
    }

    if (control.errors['pattern']) {
      if (fieldName === 'telephone') {
        return 'Le numéro doit contenir 8 chiffres après +216';
      }
      if (fieldName === 'loyer') {
        return 'Format invalide (ex: 850.00)';
      }
      if (fieldName === 'etatLieuxUrl') {
        return 'URL invalide (doit commencer par http:// ou https://)';
      }
    }

    if (control.errors['maxlength']) {
      return '500 caractères maximum';
    }

    return 'Valeur invalide';
  }

  hasError(fieldName: string): boolean {
    const control = this.form.get(fieldName);
    return !!(control && control.invalid && control.touched);
  }

  private normalizeWhitespace(value: string): string {
    return (value || '').trim().replace(/\s+/g, ' ');
  }
}
