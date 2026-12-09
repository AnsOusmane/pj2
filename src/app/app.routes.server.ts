import { RenderMode, ServerRoute } from '@angular/ssr';

// PRÉ-RENDU (angular.json : outputMode « static ») : chaque route publique est
// rendue en HTML au moment du `ng build` (dist/pj2/browser/<route>/index.html).
// Le visiteur reçoit une page déjà remplie, affichée avant même le chargement
// du JS ; Angular « hydrate » ensuite ce HTML pour le rendre interactif.
//
// L'espace admin (jamais pré-rendable : auth côté navigateur) vit désormais
// dans admin-app/, une application Angular séparée — plus de route ici à exclure.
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
  {
    path: '**',
    renderMode: RenderMode.Prerender
  }
];
