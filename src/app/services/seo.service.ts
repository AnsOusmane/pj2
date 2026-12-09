import { Injectable, inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { Meta } from '@angular/platform-browser';

/** Adresse publique du site : base des URL canoniques et des aperçus de partage. */
export const SITE_URL = 'https://sencsu.sn';

/** Image de partage par défaut (reprise de index.html) : rétablie hors pages article. */
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og-image.jpg`;

export interface PageSeo {
  /** Titre de la page (celui de la route, déjà appliqué au <title> par le Router). */
  title: string;
  description: string;
  /** Chemin de la page (ex. « /media »), sans paramètres ni ancre. */
  path: string;
  /** true → la page ne doit pas être indexée (ex. page 404). */
  noindex?: boolean;
  /** Image d'aperçu de partage (og:image). Par défaut : l'image du site. */
  image?: string;
  /** Type Open Graph : « article » pour une actualité, « website » sinon. */
  type?: 'website' | 'article';
}

// Le <title> par route est géré nativement par Angular Router (propriété
// `title` de chaque Route). Ce service applique le reste à partir des données
// de la route : meta description, URL canonique, aperçu de partage (Open Graph)
// et consigne d'indexation. Exécuté aussi au pré-rendu : les balises sont donc
// présentes dans le HTML servi aux moteurs de recherche et aux réseaux sociaux.
// Les balises communes à tout le site (og:image, og:site_name…) sont dans index.html.
@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly meta = inject(Meta);
  private readonly document = inject(DOCUMENT);

  update(page: PageSeo): void {
    const url = canonicalUrl(page.path);

    this.meta.updateTag({ name: 'description', content: page.description });
    this.meta.updateTag({ property: 'og:title', content: page.title });
    this.meta.updateTag({ property: 'og:description', content: page.description });
    this.meta.updateTag({ property: 'og:url', content: url });

    // Image et type de partage : spécifiques à la page (image d'une actualité),
    // sinon rétablis aux valeurs par défaut du site, car ce service tourne à
    // chaque navigation et ne doit pas laisser l'image d'un article précédent.
    this.meta.updateTag({ property: 'og:image', content: page.image || DEFAULT_OG_IMAGE });
    this.meta.updateTag({ property: 'og:type', content: page.type || 'website' });

    let link = this.document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');

    if (page.noindex) {
      // Page à ne pas indexer : pas d'URL canonique (consignes contradictoires).
      this.meta.updateTag({ name: 'robots', content: 'noindex' });
      link?.remove();
      return;
    }
    this.meta.removeTag('name="robots"');

    // Une seule URL de référence par page : évite que « /media » et « /media/ »
    // (ou une URL avec paramètres) soient vues comme du contenu en double.
    if (!link) {
      link = this.document.createElement('link');
      link.setAttribute('rel', 'canonical');
      this.document.head.appendChild(link);
    }
    link.setAttribute('href', url);
  }
}

/** « /media/?x=1#y » → « https://sencsu.sn/media » ; « / » → « https://sencsu.sn/ ». */
export function canonicalUrl(path: string): string {
  const clean = path.split(/[?#]/)[0].replace(/\/+$/, '');
  return SITE_URL + (clean || '/');
}
