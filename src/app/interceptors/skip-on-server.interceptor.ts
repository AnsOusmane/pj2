import { HttpInterceptorFn } from '@angular/common/http';
import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformServer } from '@angular/common';
import { EMPTY } from 'rxjs';

/**
 * PRÉ-RENDU : aucune requête HTTP n'est envoyée pendant le build.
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
 */
export const SkipOnServerInterceptor: HttpInterceptorFn = (req, next) =>
  isPlatformServer(inject(PLATFORM_ID)) ? EMPTY : next(req);
