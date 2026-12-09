import { HttpInterceptorFn } from '@angular/common/http';
import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformServer } from '@angular/common';
import { EMPTY } from 'rxjs';

/**
 * PRÉ-RENDU : par défaut, aucune requête HTTP n'est envoyée pendant le build.
 *
 * Les pages sont pré-rendues en HTML au moment du `ng build`. Si les appels à
 * l'API partaient à ce moment-là :
 *  - le build dépendrait du backend Render (réveil à froid de 30-60 s, échecs) ;
 *  - les données (actualités, communiqués…) seraient figées dans le HTML à la
 *    date du build, et non celles publiées depuis via l'admin.
 *
 * Côté serveur, la requête se termine donc immédiatement sans réponse : la page
 * est pré-rendue dans son état « Chargement… », puis le navigateur charge les
 * vraies données à l'ouverture. Côté navigateur, rien ne change.
 *
 * EXCEPTION — ACTUALITÉS (lecture seule) : pour que chaque page /actualites/:slug
 * soit pré-rendue AVEC son contenu (titre, résumé, image, JSON-LD), indispensable
 * au référencement et aux aperçus de partage WhatsApp/Facebook (qui n'exécutent
 * pas le JS), on laisse passer les GET vers /actualites au pré-rendu. C'est
 * justement le comportement voulu ici : le HTML de l'article est figé au build
 * et rafraîchi à chaque reconstruction (déclenchée à la publication). Les autres
 * appels (POST/PUT…) ne partent jamais du site public.
 */
function isPrerenderableActualites(url: string, method: string): boolean {
  return method === 'GET' && /\/actualites(\/|$|\?)/.test(url);
}

export const SkipOnServerInterceptor: HttpInterceptorFn = (req, next) => {
  if (!isPlatformServer(inject(PLATFORM_ID))) return next(req);
  return isPrerenderableActualites(req.url, req.method) ? next(req) : EMPTY;
};
