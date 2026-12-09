import { RenderMode, ServerRoute } from '@angular/ssr';
import { environment } from '../environments/environment';

// PRÉ-RENDU (angular.json : outputMode « static ») : chaque route publique est
// rendue en HTML au moment du `ng build` (dist/pj2/browser/<route>/index.html).
// Le visiteur reçoit une page déjà remplie, affichée avant même le chargement
// du JS ; Angular « hydrate » ensuite ce HTML pour le rendre interactif.
//
// L'espace admin (jamais pré-rendable : auth côté navigateur) vit désormais
// dans admin-app/, une application Angular séparée — plus de route ici à exclure.

// Récupère les slugs des actualités à pré-rendre. Appel réseau au build (seule
// exception, cf. skip-on-server.interceptor.ts) : on réveille le backend Render
// et on réessaie une fois. En cas d'échec, on renvoie [] → le build réussit
// sans pré-rendre d'article ; ceux publiés sont servis en 200 via .htaccess puis
// pré-rendus au build suivant.
async function fetchActualiteSlugs(): Promise<string[]> {
  const url = `${environment.apiBaseUrl}/actualites`;
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const controller = new AbortController();
      // Court : au-delà, on renonce plutôt que de risquer d'abandonner toute
      // l'extraction des routes du build. En CI (Phase 4) le backend est réveillé
      // avant le build, donc la réponse est quasi immédiate.
      const timer = setTimeout(() => controller.abort(), 20000);
      const res = await fetch(url, { signal: controller.signal });
      clearTimeout(timer);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const slugs = (Array.isArray(data) ? data : [])
        .map((a: { slug?: string }) => a?.slug)
        .filter((s: unknown): s is string => typeof s === 'string' && s.length > 0);
      console.log(`[prerender] ${slugs.length} actualité(s) à pré-rendre`);
      return slugs;
    } catch (err) {
      console.warn(`[prerender] actualités, tentative ${attempt}/2 échouée :`, (err as Error).message);
    }
  }
  console.warn('[prerender] actualités indisponibles : build sans page article pré-rendue.');
  return [];
}

export const serverRoutes: ServerRoute[] = [
  {
    // Route paramétrée : on liste les programmes à pré-rendre (cf. les
    // *ngSwitchCase de programme.html). Un autre id n'a pas de page : code 404,
    // servi avec la coquille index.csr.html (cf. public/.htaccess).
    path: 'programme/:id',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () =>
      ['0-5-ans', 'plan-sesame', 'cesarienne', 'dialyse'].map((id) => ({ id })),
  },
  // Une page par actualité, pré-rendue avec son contenu (SEO + partage social).
  // Seulement si la rubrique est active : en prod (actualitesEnabled = false) on
  // ne pré-rend aucun article et on n'appelle pas le backend au build.
  ...(environment.actualitesEnabled
    ? [{
        path: 'actualites/:slug',
        renderMode: RenderMode.Prerender,
        getPrerenderParams: async () => (await fetchActualiteSlugs()).map((slug) => ({ slug })),
      } as ServerRoute]
    : []),
  {
    path: '**',
    renderMode: RenderMode.Prerender
  }
];
