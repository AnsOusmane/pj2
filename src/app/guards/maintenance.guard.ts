import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { environment } from '../../environments/environment';

// MODE MAINTENANCE GLOBAL : quand environment.maintenanceMode est actif, toutes
// les routes publiques sont redirigées vers la page /maintenance. Même principe
// que appelsOffreGuard, mais appliqué à l'ensemble du site (cf. app.routes.ts,
// où le garde est ajouté à chaque route sauf /maintenance elle-même).
export const maintenanceGuard: CanActivateFn = () => {
  if (!environment.maintenanceMode) return true;
  return inject(Router).createUrlTree(['/maintenance']);
};
