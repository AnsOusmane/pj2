import { ApplicationConfig } from '@angular/core';
import { provideRouter, withInMemoryScrolling, withNavigationErrorHandler } from '@angular/router';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { provideClientHydration } from '@angular/platform-browser';

import { routes } from './app.routes';
import { RetryInterceptor } from './interceptors/retry.interceptor';
import { SkipOnServerInterceptor } from './interceptors/skip-on-server.interceptor';

/**
 * Vrai si l'erreur est un échec de chargement de « chunk » lazy. Cela arrive
 * quand un onglet resté ouvert garde l'ancien index.html : après un nouveau
 * déploiement, les fichiers chunk-XXXX.js ont changé de nom, donc l'ancien
 * n'existe plus (404 → coquille HTML servie à la place). L'import du composant
 * échoue et la page « ne vient pas ».
 */
function isChunkLoadError(err: unknown): boolean {
  const name = err instanceof Error ? err.name : '';
  const msg = (err instanceof Error ? err.message : String(err ?? '')) || '';
  return (
    name === 'ChunkLoadError' ||
    /Loading chunk [\w-]+ failed/i.test(msg) ||
    /(Failed to fetch|error loading|Importing a module script failed).*dynamically imported module/i.test(msg) ||
    /Failed to fetch dynamically imported module/i.test(msg)
  );
}

export const appConfig: ApplicationConfig = {
  providers: [
    // Routing
    provideRouter(
      routes,
      withInMemoryScrolling({
        scrollPositionRestoration: 'top'
      }),
      // Échec de chargement d'un chunk lazy (déploiement pendant que l'onglet
      // était ouvert) : on recharge la page sur l'URL visée pour récupérer le
      // nouvel index.html et les nouveaux noms de chunks. Une seule tentative
      // par URL (fenêtre de 20 s) pour éviter toute boucle de rechargement.
      withNavigationErrorHandler((event) => {
        if (typeof window === 'undefined' || !isChunkLoadError(event.error)) {
          return;
        }
        const url = event.url || window.location.pathname;
        try {
          const key = 'chunk-reload:' + url;
          const last = Number(sessionStorage.getItem(key) || 0);
          if (Date.now() - last < 20000) {
            return;
          }
          sessionStorage.setItem(key, String(Date.now()));
        } catch {
          // sessionStorage indisponible (mode privé strict) : on recharge quand même.
        }
        window.location.assign(url);
      })
    ),

    // HTTP Client + Interceptors :
    //  - SkipOnServer : aucune requête pendant le pré-rendu (cf. son fichier) ;
    //  - Retry : retry au réveil à froid de Render.
    // (JWT/session : gérés par admin-app, qui héberge désormais /admin et /login.)
    // withFetch() : requis pour que les appels HTTP tournent correctement au
    // pré-rendu Node (pages /actualites/:slug remplies au build), et recommandé
    // en SSR de façon générale.
    provideHttpClient(
      withFetch(),
      withInterceptors([SkipOnServerInterceptor, RetryInterceptor])
    ),

    // Hydratation des pages pré-rendues : Angular réutilise le HTML déjà affiché
    // au lieu de tout reconstruire.
    //
    // PAS de withEventReplay() : testé (Angular 20.3), il traite DEUX fois un
    // clic fait après l'hydratation mais avant que l'app soit « stable » — or
    // elle ne l'est pas tant qu'une requête API est en cours (réveil de Render :
    // jusqu'à 60 s). Un accordéon ou un menu s'ouvrait puis se refermait aussitôt.
    // Sans rejeu, seul un clic sur un bouton fait pendant le chargement du JS
    // (une fraction de seconde) est ignoré ; les liens marchent nativement.
    provideClientHydration()
  ]
};