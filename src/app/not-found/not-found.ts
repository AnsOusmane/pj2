import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

/**
 * Page affichée pour toute URL inconnue (route « ** »). Non indexée (noindex,
 * cf. app.routes.ts) ; le serveur renvoie le code HTTP 404 (public/.htaccess).
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="min-h-[60vh] flex flex-col items-center justify-center text-center px-6 py-16 font-exo2">
      <p class="text-7xl sm:text-8xl font-extrabold text-green-600/20 leading-none" aria-hidden="true">404</p>
      <h1 class="mt-3 text-2xl sm:text-3xl font-bold text-green-700">Page introuvable</h1>
      <p class="mt-3 max-w-md text-gray-600 leading-relaxed">
        La page que vous cherchez n'existe pas ou a été déplacée.
      </p>
      <a routerLink="/"
         class="mt-7 px-6 py-2.5 rounded-full bg-green-600 text-white font-semibold
                hover:bg-green-700 focus:outline-none focus-visible:ring-2
                focus-visible:ring-green-600 focus-visible:ring-offset-2 transition-colors">
        Retour à l'accueil
      </a>
    </section>
  `,
})
export class NotFoundComponent {}
