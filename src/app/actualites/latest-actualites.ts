import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ActualitesService } from '../services/actualites.service';
import { ActualiteCard, toCard } from './actualite.util';

// Bloc « Dernières actualités » de l'accueil : les 3 plus récentes, avec un lien
// vers la page /actualites. Contenu frais sur la page la plus visitée, et des
// liens que Google suit vers les pages article.
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-latest-actualites',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './latest-actualites.html',
  styleUrls: ['./actualites.css']
})
export class LatestActualitesComponent implements OnInit {

  cards = signal<ActualiteCard[]>([]);
  loaded = signal(false);

  constructor(private service: ActualitesService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.service.getAllActualites().subscribe({
      next: (data) => {
        this.cards.set((data || []).map(toCard).filter((c) => c.slug).slice(0, 3));
        this.loaded.set(true);
        this.cdr.markForCheck();
      },
      error: () => { this.loaded.set(true); this.cdr.markForCheck(); },
    });
  }

  onImageError(event: Event): void {
    (event.target as HTMLImageElement).src = 'assets/studio.webp';
  }
}
