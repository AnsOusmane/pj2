import { ChangeDetectionStrategy, ChangeDetectorRef, Component, Inject, OnDestroy, OnInit, signal } from '@angular/core';
import { CommonModule, DOCUMENT } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DomSanitizer, SafeResourceUrl, Title } from '@angular/platform-browser';
import { switchMap } from 'rxjs/operators';

import { ActualitesService, Actualite } from '../services/actualites.service';
import { SeoService, SITE_URL, canonicalUrl } from '../services/seo.service';
import { ActualiteCard, excerpt, extractYoutubeId, mediaUrl, rawMediaItems, toCard } from './actualite.util';

interface GalleryItem {
  type: 'image' | 'video';
  source?: 'upload' | 'youtube';
  thumbUrl: string | null;
  displayUrl?: string;
  embedUrl?: SafeResourceUrl | null;
}

const JSON_LD_ID = 'actualite-jsonld';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-actualite-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './actualite-detail.html',
  styleUrls: ['./actualites.css']
})
export class ActualiteDetailComponent implements OnInit, OnDestroy {

  loading = signal(true);
  notFound = signal(false);

  article = signal<Actualite | null>(null);
  cover = signal<string>('assets/studio.webp');
  gallery = signal<GalleryItem[]>([]);
  others = signal<ActualiteCard[]>([]);

  lightboxIndex = signal<number | null>(null);

  constructor(
    private route: ActivatedRoute,
    private service: ActualitesService,
    private seo: SeoService,
    private title: Title,
    private sanitizer: DomSanitizer,
    private cdr: ChangeDetectorRef,
    @Inject(DOCUMENT) private document: Document
  ) {}

  ngOnInit(): void {
    this.route.paramMap
      .pipe(switchMap((params) => {
        this.resetState();
        const slug = params.get('slug') || '';
        return this.service.getActualiteBySlug(slug);
      }))
      .subscribe({
        next: (a) => this.onLoaded(a),
        error: () => this.onNotFound(),
      });
  }

  ngOnDestroy(): void {
    // Retire le JSON-LD de l'article en quittant la page (évite qu'il persiste
    // sur une autre page lors d'une navigation côté navigateur).
    this.document.getElementById(JSON_LD_ID)?.remove();
  }

  private resetState(): void {
    this.loading.set(true);
    this.notFound.set(false);
    this.lightboxIndex.set(null);
  }

  private onLoaded(a: Actualite): void {
    this.article.set(a);
    this.cover.set(mediaUrl(a.image_url || rawMediaItems(a).find((m) => m.type === 'image')?.url));
    this.gallery.set(rawMediaItems(a).map((m) => this.buildGalleryItem(m)));
    this.loading.set(false);

    const path = `/actualites/${a.slug}`;
    const description = excerpt(a.content);
    this.title.setTitle(`${a.title} — Sen-CSU`);
    this.seo.update({
      title: a.title,
      description,
      path,
      image: this.cover(),
      type: 'article',
    });
    this.setJsonLd(a, description);
    this.loadOthers(a.slug);
    this.cdr.markForCheck();
  }

  private onNotFound(): void {
    this.loading.set(false);
    this.notFound.set(true);
    this.title.setTitle('Actualité introuvable — Sen-CSU');
    this.seo.update({
      title: 'Actualité introuvable',
      description: "Cette actualité n'existe pas ou n'est plus disponible.",
      path: '/actualites',
      noindex: true,
    });
    this.cdr.markForCheck();
  }

  // Autres actualités (hors celle affichée), pour la rubrique de bas de page.
  private loadOthers(slug: string | undefined): void {
    this.service.getAllActualites().subscribe({
      next: (data) => {
        this.others.set((data || []).map(toCard).filter((c) => c.slug && c.slug !== slug).slice(0, 3));
        this.cdr.markForCheck();
      },
      error: () => {},
    });
  }

  private buildGalleryItem(m: { type: string; url: string; source?: string }): GalleryItem {
    if (m.type === 'image') {
      const url = mediaUrl(m.url);
      return { type: 'image', thumbUrl: url, displayUrl: url };
    }
    if (m.source === 'youtube') {
      const id = extractYoutubeId(m.url);
      return {
        type: 'video',
        source: 'youtube',
        thumbUrl: id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : 'assets/studio.webp',
        embedUrl: id ? this.sanitizer.bypassSecurityTrustResourceUrl(`https://www.youtube.com/embed/${id}`) : null,
      };
    }
    const url = mediaUrl(m.url);
    return { type: 'video', source: 'upload', thumbUrl: null, displayUrl: url };
  }

  private setJsonLd(a: Actualite, description: string): void {
    const data = {
      '@context': 'https://schema.org',
      '@type': 'NewsArticle',
      headline: a.title,
      description,
      image: [this.cover()],
      datePublished: a.published_at,
      dateModified: a.updated_at || a.published_at,
      mainEntityOfPage: canonicalUrl(`/actualites/${a.slug}`),
      author: { '@type': 'Organization', name: 'Sen-CSU', url: SITE_URL },
      publisher: {
        '@type': 'Organization',
        name: 'Agence de la Couverture Sanitaire Universelle du Sénégal (Sen-CSU)',
        logo: { '@type': 'ImageObject', url: `${SITE_URL}/assets/logo-sen-csu.png` },
      },
    };
    let script = this.document.getElementById(JSON_LD_ID);
    if (!script) {
      script = this.document.createElement('script');
      script.id = JSON_LD_ID;
      script.setAttribute('type', 'application/ld+json');
      this.document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(data);
  }

  // ====================== LIGHTBOX ======================
  openLightbox(index: number): void { this.lightboxIndex.set(index); }
  closeLightbox(event?: Event): void { event?.stopPropagation(); this.lightboxIndex.set(null); }

  nextLightboxItem(event?: Event): void {
    event?.stopPropagation();
    const g = this.gallery();
    const i = this.lightboxIndex();
    if (i === null || g.length === 0) return;
    this.lightboxIndex.set((i + 1) % g.length);
  }

  prevLightboxItem(event?: Event): void {
    event?.stopPropagation();
    const g = this.gallery();
    const i = this.lightboxIndex();
    if (i === null || g.length === 0) return;
    this.lightboxIndex.set((i - 1 + g.length) % g.length);
  }

  onImageError(event: Event): void {
    (event.target as HTMLImageElement).src = 'assets/studio.webp';
  }
}
