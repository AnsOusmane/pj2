import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActualitesService, Actualite } from '../../services/actualites.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-actualites-gestion',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './actualites-gestion.html',
  styleUrls: ['./actualites-gestion.css']
})
export class ActualitesGestionComponent implements OnInit {

  lignes = signal<Actualite[]>([]);
  loading = signal(false);
  error = signal<string | null>(null);
  success = signal<string | null>(null);

  // Édition en ligne : id de l'actualité en cours de modification, ou null.
  editingId = signal<number | null>(null);
  editTitle = '';
  editContent = '';
  editLink = '';
  editCoverFile: File | null = null;
  saving = signal(false);

  constructor(private service: ActualitesService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.service.getAllForManage().subscribe({
      next: (data) => { this.lignes.set(data); this.loading.set(false); this.cdr.markForCheck(); },
      error: (err) => { this.error.set(err?.error?.message || 'Erreur de chargement'); this.loading.set(false); this.cdr.markForCheck(); }
    });
  }

  // Affiche / masque l'actualité sur le site public.
  toggleActive(a: Actualite): void {
    this.resetMessages();
    const next = !a.is_active;
    this.service.setActive(a.id!, next).subscribe({
      next: () => {
        this.success.set(next ? `« ${a.title} » est de nouveau visible.` : `« ${a.title} » a été masquée.`);
        this.load();
      },
      error: (err) => { this.error.set(err?.error?.message || 'Erreur de mise à jour.'); this.cdr.markForCheck(); }
    });
  }

  supprimer(a: Actualite): void {
    if (!confirm(`Supprimer définitivement l'actualité « ${a.title} » ? Cette action est irréversible.`)) return;
    this.resetMessages();
    this.service.delete(a.id!).subscribe({
      next: () => { this.success.set('Actualité supprimée.'); this.load(); },
      error: (err) => { this.error.set(err?.error?.message || 'Erreur lors de la suppression.'); this.cdr.markForCheck(); }
    });
  }

  // ====================== ÉDITION ======================
  openEdit(a: Actualite): void {
    this.resetMessages();
    this.editingId.set(a.id!);
    this.editTitle = a.title;
    this.editContent = a.content || '';
    this.editLink = a.link || '';
    this.editCoverFile = null;
  }

  cancelEdit(): void {
    this.editingId.set(null);
    this.editCoverFile = null;
  }

  onEditCoverSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.editCoverFile = input.files && input.files.length > 0 ? input.files[0] : null;
  }

  saveEdit(a: Actualite): void {
    if (this.editTitle.trim().length < 3 || this.editContent.trim().length < 10) {
      this.error.set('Titre (3 caractères min.) et contenu (10 caractères min.) obligatoires.');
      return;
    }
    this.resetMessages();
    this.saving.set(true);

    const formData = new FormData();
    formData.append('title', this.editTitle.trim());
    formData.append('content', this.editContent.trim());
    formData.append('link', this.editLink.trim());
    if (this.editCoverFile) formData.append('thumbnail', this.editCoverFile);

    this.service.updateActualiteWithUpload(a.id!, formData).subscribe({
      next: () => {
        this.saving.set(false);
        this.success.set('Actualité mise à jour.');
        this.editingId.set(null);
        this.load();
      },
      error: (err) => {
        this.saving.set(false);
        this.error.set(err?.error?.message || 'Erreur lors de la mise à jour.');
        this.cdr.markForCheck();
      }
    });
  }

  private resetMessages(): void {
    this.error.set(null);
    this.success.set(null);
  }

  trackById(_: number, item: Actualite): number {
    return item.id!;
  }
}
