import { Component, Input, Output, EventEmitter } from '@angular/core';
import { Locataire } from '../../../../models/locataire.model';

@Component({
  selector: 'app-locataire-list',
  templateUrl: './locataire-list.component.html',
  styleUrls: ['./locataire-list.component.scss'],
  standalone: false
})
export class LocataireListComponent {
  @Input() locataires: Locataire[] = [];
  @Input() loading = false;
  @Input() error: string | null = null;
  @Input() totalCount = 0;
  @Input() hasActiveFilters = false;
  @Output() create = new EventEmitter<void>();
  @Output() edit = new EventEmitter<Locataire>();
  @Output() delete = new EventEmitter<string>();
  @Output() retry = new EventEmitter<void>();
  @Output() resetFilters = new EventEmitter<void>();

  onCreate(): void {
    this.create.emit();
  }

  onEdit(locataire: Locataire): void {
    this.edit.emit(locataire);
  }

  onDelete(id: string): void {
    this.delete.emit(id);
  }

  onRetry(): void {
    this.retry.emit();
  }

  onResetFilters(): void {
    this.resetFilters.emit();
  }

  trackByLocataireId(index: number, locataire: Locataire): string {
    return locataire.id || index.toString();
  }
}
