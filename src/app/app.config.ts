import { ApplicationConfig } from '@angular/core';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { provideClientHydration } from '@angular/platform-browser';

import { routes } from './app.routes';
import { RetryInterceptor } from './interceptors/retry.interceptor';
import { SkipOnServerInterceptor } from './interceptors/skip-on-server.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    // Routing
    provideRouter(
      routes,
      withInMemoryScrolling({
        scrollPositionRestoration: 'top'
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