import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { environment } from '../../environments/environment';

import { NewslettersService } from '../services/newsletters.service';
import { VideosService } from '../services/videos.service';
import { TestimonialsService } from '../services/testimonials.service';
import { ActualitesService } from '../services/actualites.service';
import { FacebookService, FacebookPost } from '../services/facebook.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-media',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './media.html',
  styleUrls: ['./media.css']
})
export class MediaComponent implements OnInit {

  // Onglet « Actualités » masqué en prod (cf. environment.actualitesEnabled) :
  // on ouvre alors « Newsletters » par défaut.
  readonly actualitesEnabled = environment.actualitesEnabled;
  activeTab = environment.actualitesEnabled ? 'actualites' : 'newsletters';

  // URL de la page Facebook de l'agence (lien « Voir la page » + footer).
  readonly facebookPageUrl = 'https://www.facebook.com/CouvertureSanitaireUniverselle';

  // Fil Facebook natif (récupéré via l'API Graph côté backend).
  fbPosts: FacebookPost[] = [];
  isLoadingFbPosts = false;

  selectedVideo: any = null;
  selectedActualite: any = null; // MODAL ACTUALITE
  lightboxIndex: number | null = null; // index dans selectedActualite.gallery

  newsletters: any[] = [];
  videos: any[] = [];
  temoignages: any[] = [];
  actualites: any[] = [];

  isLoadingNewsletters = false;
  isLoadingVideos = false;
  isLoadingTestimonials = false;
  isLoadingActualites = false;

  newslettersError: string | null = null;
  videosError: string | null = null;
  testimonialsError: string | null = null;
  actualitesError: string | null = null;

  constructor(
    private sanitizer: DomSanitizer,
    private newslettersService: NewslettersService,
    private videosService: VideosService,
    private testimonialsService: TestimonialsService,
    private actualitesService: ActualitesService,
    private facebookService: FacebookService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadFacebookPosts();
    this.loadNewsletters();
    this.loadVideos();
    this.loadTestimonials();
    if (environment.actualitesEnabled) this.loadActualites();
  }

  // =====================================================
  // FACEBOOK (API Graph officielle, via backend)
  // =====================================================

  loadFacebookPosts(): void {
    this.isLoadingFbPosts = true;
    this.facebookService.getPosts().subscribe({
      next: (res) => {
        this.fbPosts = res.posts || [];
        this.isLoadingFbPosts = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.fbPosts = [];
        this.isLoadingFbPosts = false;
        this.cdr.markForCheck();
      }
    });
  }

  // =====================================================
  // HELPERS
  // =====================================================

  media(path: string | null | undefined): string {
    if (!path) return 'assets/studio.webp';

    if (path.startsWith('http')) return path;

    const cleanPath = path.startsWith('/') ? path.slice(1) : path;

    return `${environment.mediaBaseUrl}/${cleanPath}`;
  }

  onImageError(event: Event): void {
    (event.target as HTMLImageElement).src = 'assets/studio.webp';
  }

  // =====================================================
  // NEWSLETTERS
  // =====================================================

  loadNewsletters(): void {

    this.isLoadingNewsletters = true;
    this.newslettersError = null;

    this.newslettersService.getAllNewsletters().subscribe({

      next: (data: any[]) => {

        this.newsletters = data.map((item) => {

          const cover =
            item.cover_url ||
            item.cover ||
            item.image ||
            item.image_url ||
            item.photo;

          const file =
            item.file ||
            item.pdf ||
            item.document ||
            item.file_url;

          return {
            ...item,

            title: item.title || item.titre || 'Newsletter',
            excerpt: item.excerpt || item.description || item.content || '',
            date: item.date || item.created_at || item.published_at,

            cover: cover
              ? this.media(cover)
              : 'assets/studio.webp',

            file_url: file
              ? this.media(file)
              : null
          };
        });

        this.isLoadingNewsletters = false;
        this.cdr.markForCheck();
      },

      error: () => {
        this.newslettersError = 'Impossible de charger les newsletters.';
        this.isLoadingNewsletters = false;
        this.cdr.markForCheck();
      }
    });
  }

  openNewsletter(n: any): void {
    if (n.file_url) window.open(n.file_url, '_blank');
    else if (n.link) window.open(n.link, '_blank');
  }

  // =====================================================
  // VIDEOS
  // =====================================================

  loadVideos(): void {

    this.isLoadingVideos = true;

    this.videosService.getAllVideos().subscribe({

      next: (data: any[]) => {

        this.videos = data.map((v) => ({

          ...v,

          thumbnail_url: v.thumbnail
            ? this.media(v.thumbnail)
            : 'assets/studio.webp',

          video_url: v.video
            ? this.media(v.video)
            : null
        }));

        this.isLoadingVideos = false;
        this.cdr.markForCheck();
      },

      error: () => {
        this.videosError = 'Impossible de charger les vidéos.';
        this.isLoadingVideos = false;
        this.cdr.markForCheck();
      }
    });
  }

  openVideoModal(video: any): void {

    let embedUrl: SafeResourceUrl | null = null;

    if (video.embed_url) {
      embedUrl = this.sanitizer.bypassSecurityTrustResourceUrl(video.embed_url);
    }

    this.selectedVideo = {
      title: video.title,
      description: video.description,
      embed_url: embedUrl,
      video_url: video.video_url
    };
    this.cdr.markForCheck();
  }

  closeModal(): void {
    this.selectedVideo = null;
    this.cdr.markForCheck();
  }

  // =====================================================
  // TEMOIGNAGES
  // =====================================================

  loadTestimonials(): void {

    this.isLoadingTestimonials = true;

    this.testimonialsService.getAllTestimonials().subscribe({

      next: (data: any[]) => {

        this.temoignages = data.map((item) => {

          const photo =
            item.photo_url ||
            item.photo ||
            item.image ||
            item.avatar;

          return {
            ...item,

            name: item.name || item.nom || 'Utilisateur',
            quote: item.quote || item.message || item.content || '',
            location: item.location || item.region || '',

            photo_url: photo
              ? this.media(photo)
              : 'assets/avatar.svg'
          };
        });

        this.isLoadingTestimonials = false;
        this.cdr.markForCheck();
      },

      error: () => {
        this.testimonialsError = 'Impossible de charger les témoignages.';
        this.isLoadingTestimonials = false;
        this.cdr.markForCheck();
      }
    });
  }

  // =====================================================
  // ACTUALITES
  // =====================================================

  loadActualites(): void {

    this.isLoadingActualites = true;

    this.actualitesService.getAllActualites().subscribe({

      next: (data: any[]) => {

        this.actualites = data.map((item) => {

          const image =
            item.image_url ||
            item.image ||
            item.photo ||
            item.cover;

          // Galerie façon Facebook (plusieurs images/vidéos). Si absente (anciennes
          // actualités créées avant cette fonctionnalité), on reconstitue une
          // galerie à partir de l'unique vidéo historique (video_url / video).
          const rawMedia: { type: string; url: string; source?: string }[] = Array.isArray(item.media) ? item.media : [];
          let gallery = rawMedia.map((m) => this.buildGalleryItem(m));
          if (gallery.length === 0) {
            if (item.video_url) gallery.push(this.buildGalleryItem({ type: 'video', url: item.video_url, source: 'youtube' }));
            if (item.video) gallery.push(this.buildGalleryItem({ type: 'video', url: item.video, source: 'upload' }));
          }

          return {
            ...item,

            title: item.title || item.titre || 'Actualité',
            content: item.content || item.description || '',
            published_at: item.published_at || item.date || item.created_at,

            image_url: image
              ? this.media(image)
              : 'assets/studio.webp',

            gallery,
            hasVideo: gallery.some((g) => g.type === 'video')
          };
        });

        this.isLoadingActualites = false;
        this.cdr.markForCheck();
      },

      error: () => {
        this.actualitesError = 'Impossible de charger les actualités.';
        this.isLoadingActualites = false;
        this.cdr.markForCheck();
      }
    });
  }

  // Extrait l'ID vidéo d'un lien YouTube (watch?v=, youtu.be/, embed/, shorts/)
  // pour reconstruire une URL /embed/ valide en iframe — YouTube refuse
  // d'intégrer ses pages "watch" directement (X-Frame-Options).
  private extractYoutubeId(url: string): string | null {
    const match = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{6,})/);
    return match ? match[1] : null;
  }

  // Normalise un item de galerie (venant de l'API) en objet prêt à afficher :
  // vignette (thumbUrl), lecture (displayUrl ou embedUrl selon le type/source).
  private buildGalleryItem(m: { type: string; url: string; source?: string }): any {
    if (m.type === 'image') {
      const url = this.media(m.url);
      return { type: 'image', thumbUrl: url, displayUrl: url };
    }

    if (m.source === 'youtube') {
      const id = this.extractYoutubeId(m.url);
      return {
        type: 'video',
        source: 'youtube',
        thumbUrl: id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : 'assets/studio.webp',
        embedUrl: id ? this.sanitizer.bypassSecurityTrustResourceUrl(`https://www.youtube.com/embed/${id}`) : null
      };
    }

    const url = this.media(m.url);
    return { type: 'video', source: 'upload', thumbUrl: null, displayUrl: url };
  }

  // Limité à 6 vignettes dans la modale (façon Facebook, "+N" sur la dernière).
  get visibleGalleryItems(): any[] {
    return (this.selectedActualite?.gallery || []).slice(0, 6);
  }

  // =====================================================
  // MODAL ACTUALITE
  // =====================================================

  openActualite(actualite: any): void {
    this.selectedActualite = actualite;
    this.lightboxIndex = null;
    this.cdr.markForCheck();
  }

  closeActualite(): void {
    this.selectedActualite = null;
    this.lightboxIndex = null;
    this.cdr.markForCheck();
  }

  // =====================================================
  // LIGHTBOX GALERIE (façon Facebook)
  // =====================================================

  openLightbox(index: number): void {
    this.lightboxIndex = index;
    this.cdr.markForCheck();
  }

  closeLightbox(event?: Event): void {
    event?.stopPropagation();
    this.lightboxIndex = null;
    this.cdr.markForCheck();
  }

  nextLightboxItem(event?: Event): void {
    event?.stopPropagation();
    const gallery = this.selectedActualite?.gallery || [];
    if (this.lightboxIndex === null || gallery.length === 0) return;
    this.lightboxIndex = (this.lightboxIndex + 1) % gallery.length;
    this.cdr.markForCheck();
  }

  prevLightboxItem(event?: Event): void {
    event?.stopPropagation();
    const gallery = this.selectedActualite?.gallery || [];
    if (this.lightboxIndex === null || gallery.length === 0) return;
    this.lightboxIndex = (this.lightboxIndex - 1 + gallery.length) % gallery.length;
    this.cdr.markForCheck();
  }
}