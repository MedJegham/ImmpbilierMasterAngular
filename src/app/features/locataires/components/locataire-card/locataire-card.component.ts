import { Component, Input, Output, EventEmitter, signal } from '@angular/core';
import { Locataire } from '../../../../models/locataire.model';
import { formatTunisiaPhone, getPaymentStatus, toDate } from '../../utils/locataire.utils';

@Component({
  selector: 'app-locataire-card',
  templateUrl: './locataire-card.component.html',
  styleUrls: ['./locataire-card.component.scss'],
  standalone: false
})
export class LocataireCardComponent {
  @Input() locataire!: Locataire;
  @Output() edit = new EventEmitter<Locataire>();
  @Output() delete = new EventEmitter<string>();

  copied = signal(false);

  onEdit(): void {
    this.edit.emit(this.locataire);
  }

  onDelete(): void {
    if (this.locataire.id) {
      this.delete.emit(this.locataire.id);
    }
  }

  async copyPhone(): Promise<void> {
    if (!navigator.clipboard) {
      return;
    }

    await navigator.clipboard.writeText(this.locataire.telephone);
    this.copied.set(true);

    window.setTimeout(() => {
      this.copied.set(false);
    }, 1800);
  }

  formatDate(date: Locataire['datePaiement']): string {
    return toDate(date).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('fr-TN', {
      style: 'currency',
      currency: 'TND',
      maximumFractionDigits: 0
    }).format(amount);
  }

  get formattedPhone(): string {
    return formatTunisiaPhone(this.locataire.telephone);
  }

  get paymentStatus() {
    return getPaymentStatus(this.locataire.datePaiement);
  }

  get whatsappLink(): string {
    return `https://wa.me/${(this.locataire.telephone || '').replace(/\D/g, '')}`;
  }

  get callLink(): string {
    return `tel:${this.locataire.telephone}`;
  }

  get hasDocument(): boolean {
    return !!(this.locataire.etatLieuxUrl || '').trim();
  }
}
