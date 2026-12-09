import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ActualitesService } from '../services/actualites.service';
import { ActualiteCard, toCard } from './actualite.util';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-actualites-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './actualites-list.html',
  styleUrls: ['./actualites.css']
})
export class ActualitesListComponent implements OnInit {

  readonly PAGE = 9; // nombre de cartes ajoutées à chaque « Charger plus »

  cards = signal<ActualiteCard[]>([]);
  visibleCount = signal(this.PAGE);
  loading = signal(true);
  error = signal<string | null>(null);

  constructor(private service: ActualitesService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    this.service.getAllActualites().subscribe({
      next: (data) => {
        this.cards.set((data || []).map(toCard).filter((c) => c.slug));
        this.loading.set(false);
        this.cdr.markForCheck();
      },
      error: () => {
        this.error.set('Impossible de charger les actualités pour le moment.');
        this.loading.set(false);
        this.cdr.markForCheck();
      }
    });
  }

  get visibleCards(): ActualiteCard[] {
    return this.cards().slice(0, this.visibleCount());
  }

  get hasMore(): boolean {
    return this.visibleCount() < this.cards().length;
  }

  showMore(): void {
    this.visibleCount.set(this.visibleCount() + this.PAGE);
  }

  onImageError(event: Event): void {
    (event.target as HTMLImageElement).src = 'assets/studio.webp';
  }
}
