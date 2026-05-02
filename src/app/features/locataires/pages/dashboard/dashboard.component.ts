import { Component, computed, signal } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { LocataireService } from '../../services/locataire.service';
import { Locataire, LocataireFormData } from '../../../../models/locataire.model';
import { ConfirmDialogComponent } from '../../../../shared/components/confirm-dialog/confirm-dialog.component';
import { FormDialogComponent } from '../../../../shared/components/form-dialog/form-dialog.component';
import { getPaymentStatus, matchesLocataireSearch } from '../../utils/locataire.utils';

type TenantFilter = 'all' | 'attention' | 'missingDocument';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
  standalone: false
})
export class DashboardComponent {
  editingLocataire = signal<Locataire | undefined>(undefined);
  searchTerm = signal('');
  activeFilter = signal<TenantFilter>('all');

  locataires;
  loading;
  error;

  totalLocataires;
  totalRevenu;
  dueSoonLocataires;
  missingDocuments;
  filteredLocataires;
  hasActiveFilters;

  constructor(
    private locataireService: LocataireService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {
    this.locataires = this.locataireService.locataires;
    this.loading = this.locataireService.loading;
    this.error = this.locataireService.error;
    this.totalLocataires = computed(() => this.locataires().length);
    this.totalRevenu = computed(() => 
      this.locataires().reduce((sum, l) => sum + l.loyer, 0)
    );
    this.dueSoonLocataires = computed(() =>
      this.locataires().filter(locataire => getPaymentStatus(locataire.datePaiement).daysDifference <= 7).length
    );
    this.missingDocuments = computed(() =>
      this.locataires().filter(locataire => !(locataire.etatLieuxUrl || '').trim()).length
    );
    this.filteredLocataires = computed(() => {
      const search = this.searchTerm();
      const filter = this.activeFilter();

      return this.locataires().filter(locataire => {
        if (!matchesLocataireSearch(locataire, search)) {
          return false;
        }

        if (filter === 'attention') {
          return getPaymentStatus(locataire.datePaiement).daysDifference <= 7;
        }

        if (filter === 'missingDocument') {
          return !(locataire.etatLieuxUrl || '').trim();
        }

        return true;
      });
    });
    this.hasActiveFilters = computed(() => !!this.searchTerm().trim() || this.activeFilter() !== 'all');
  }

  onAddNew(): void {
    this.editingLocataire.set(undefined);
    this.openFormDialog();
  }

  onEdit(locataire: Locataire): void {
    this.editingLocataire.set(locataire);
    this.openFormDialog();
  }

  onSearch(term: string): void {
    this.searchTerm.set(term);
  }

  clearSearch(): void {
    this.searchTerm.set('');
  }

  setActiveFilter(filter: TenantFilter): void {
    this.activeFilter.set(filter);
  }

  resetFilters(): void {
    this.searchTerm.set('');
    this.activeFilter.set('all');
  }

  onRetry(): void {
    this.locataireService.reloadLocataires();
  }

  async onDelete(id: string): Promise<void> {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      data: {
        title: 'Confirmer la suppression',
        message: 'Êtes-vous sûr de vouloir supprimer ce locataire ? Cette action est irréversible.',
        confirmText: 'Supprimer',
        cancelText: 'Annuler'
      }
    });

    dialogRef.afterClosed().subscribe(async (confirmed) => {
      if (confirmed) {
        try {
          await this.locataireService.deleteLocataire(id);
          this.showSuccess('Locataire supprimé avec succès');
        } catch (error) {
          this.showError('Erreur lors de la suppression');
        }
      }
    });
  }

  private openFormDialog(): void {
    const dialogRef = this.dialog.open(FormDialogComponent, {
      width: '920px',
      maxWidth: '95vw',
      maxHeight: '92vh',
      data: {
        locataire: this.editingLocataire()
      },
      disableClose: true,
      panelClass: 'locataire-dialog-panel'
    });

    dialogRef.afterClosed().subscribe(async (formData: LocataireFormData) => {
      const editingLoc = this.editingLocataire();
      this.editingLocataire.set(undefined);

      if (formData) {
        try {
          if (editingLoc?.id) {
            await this.locataireService.updateLocataire(editingLoc.id, formData);
            this.showSuccess('Locataire mis à jour avec succès');
          } else {
            await this.locataireService.addLocataire(formData);
            this.showSuccess('Locataire ajouté avec succès');
          }
        } catch (error) {
          this.showError(this.error() || 'Une erreur est survenue');
        }
      }
    });
  }

  private showSuccess(message: string): void {
    this.snackBar.open(message, 'Fermer', {
      duration: 3000,
      horizontalPosition: 'end',
      verticalPosition: 'top',
      panelClass: ['success-snackbar']
    });
  }

  private showError(message: string): void {
    this.snackBar.open(message, 'Fermer', {
      duration: 4000,
      horizontalPosition: 'end',
      verticalPosition: 'top',
      panelClass: ['error-snackbar']
    });
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('fr-TN', {
      style: 'currency',
      currency: 'TND',
      maximumFractionDigits: 0
    }).format(amount);
  }

  get resultCount(): number {
    return this.filteredLocataires().length;
  }
}
