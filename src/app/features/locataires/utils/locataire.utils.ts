import { Timestamp } from '@angular/fire/firestore';
import { Locataire } from '../../../models/locataire.model';

export const TUNISIA_PHONE_PREFIX = '+216';

export type PaymentStatusTone = 'scheduled' | 'dueSoon' | 'past';

export interface PaymentStatus {
  tone: PaymentStatusTone;
  label: string;
  helper: string;
  daysDifference: number;
}

export function toDate(value: Timestamp | Date): Date {
  if (value instanceof Date) {
    return value;
  }

  if (value && typeof value.toDate === 'function') {
    return value.toDate();
  }

  return new Date(value as unknown as string);
}

export function normalizeTunisiaLocalPhone(rawPhone: string): string {
  let digits = (rawPhone || '').replace(/\D/g, '');

  if (digits.startsWith('216')) {
    digits = digits.slice(3);
  }

  if (digits.startsWith('0') && digits.length === 9) {
    digits = digits.slice(1);
  }

  return digits.slice(0, 8);
}

export function buildTunisiaPhoneNumber(localPhone: string): string {
  const digits = normalizeTunisiaLocalPhone(localPhone);
  return digits ? `${TUNISIA_PHONE_PREFIX}${digits}` : TUNISIA_PHONE_PREFIX;
}

export function formatTunisiaPhone(rawPhone: string): string {
  const digits = normalizeTunisiaLocalPhone(rawPhone);

  if (digits.length !== 8) {
    return rawPhone || TUNISIA_PHONE_PREFIX;
  }

  return `${TUNISIA_PHONE_PREFIX} ${digits.slice(0, 2)} ${digits.slice(2, 5)} ${digits.slice(5, 8)}`;
}

export function getPaymentStatus(date: Timestamp | Date): PaymentStatus {
  const dueDate = startOfDay(toDate(date));
  const today = startOfDay(new Date());
  const daysDifference = Math.round((dueDate.getTime() - today.getTime()) / 86400000);

  if (daysDifference < 0) {
    const dayLabel = Math.abs(daysDifference) === 1 ? 'hier' : `il y a ${Math.abs(daysDifference)} jours`;

    return {
      tone: 'past',
      label: 'Date passée',
      helper: `Prévu ${dayLabel}`,
      daysDifference
    };
  }

  if (daysDifference === 0) {
    return {
      tone: 'dueSoon',
      label: 'Aujourd\'hui',
      helper: 'Paiement prévu aujourd\'hui',
      daysDifference
    };
  }

  if (daysDifference <= 7) {
    return {
      tone: 'dueSoon',
      label: `Dans ${daysDifference} j`,
      helper: 'À surveiller cette semaine',
      daysDifference
    };
  }

  return {
    tone: 'scheduled',
    label: dueDate.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'short'
    }),
    helper: 'Échéance planifiée',
    daysDifference
  };
}

export function matchesLocataireSearch(locataire: Locataire, rawSearch: string): boolean {
  const search = rawSearch.trim().toLowerCase();

  if (!search) {
    return true;
  }

  const haystacks = [
    locataire.nom || '',
    locataire.telephone || '',
    formatTunisiaPhone(locataire.telephone || ''),
    locataire.notes || '',
    locataire.etatLieuxUrl || ''
  ];

  return haystacks.some(value => value.toLowerCase().includes(search));
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}
