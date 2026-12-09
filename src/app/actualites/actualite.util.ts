import { environment } from '../../environments/environment';
import { Actualite, ActualiteMediaItem } from '../services/actualites.service';

// Reconstruit l'URL complète d'un média (même logique que media.ts) : une URL
// absolue est renvoyée telle quelle, un chemin relatif est préfixé par
// l'origine des médias (Cloudinary en prod, backend local en dev).
export function mediaUrl(path: string | null | undefined): string {
  if (!path) return 'assets/studio.webp';
  if (path.startsWith('http')) return path;
  const clean = path.startsWith('/') ? path.slice(1) : path;
  return `${environment.mediaBaseUrl}/${clean}`;
}

// Médias bruts d'une actualité (galerie façon Facebook), en reconstituant la
// galerie à partir de l'unique vidéo historique pour les anciennes actualités.
export function rawMediaItems(a: Actualite): ActualiteMediaItem[] {
  const media = Array.isArray(a.media) ? a.media : [];
  if (media.length > 0) return media;
  const fallback: ActualiteMediaItem[] = [];
  if (a.video_url) fallback.push({ type: 'video', url: a.video_url, source: 'youtube' });
  if (a.video) fallback.push({ type: 'video', url: a.video, source: 'upload' });
  return fallback;
}

export interface ActualiteCard {
  title: string;
  slug: string;
  content: string;
  cover: string;
  publishedAt: string | undefined;
  mediaCount: number;
  hasVideo: boolean;
}

// Modèle d'affichage léger pour les listes (accueil, page /actualites).
export function toCard(a: Actualite): ActualiteCard {
  const media = rawMediaItems(a);
  const cover = a.image_url || (media.find((m) => m.type === 'image')?.url);
  return {
    title: a.title || 'Actualité',
    slug: a.slug || '',
    content: a.content || '',
    cover: mediaUrl(cover),
    publishedAt: a.published_at || a.updated_at,
    mediaCount: media.length,
    hasVideo: media.some((m) => m.type === 'video'),
  };
}

// Extrait l'ID d'une vidéo YouTube (watch?v=, youtu.be/, embed/, shorts/) pour
// reconstruire une URL /embed/ intégrable en iframe.
export function extractYoutubeId(url: string): string | null {
  const match = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{6,})/);
  return match ? match[1] : null;
}

// Résumé texte pour la meta description : une seule ligne, coupée proprement à
// la fin d'un mot, sans couper un mot en deux. ~160 caractères (limite Google).
export function excerpt(text: string | null | undefined, max = 160): string {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  const lastSpace = cut.lastIndexOf(' ');
  return (lastSpace > 40 ? cut.slice(0, lastSpace) : cut).replace(/[.,;:]$/, '') + '…';
}
