// src/environments/environment.prod.ts
export const environment = {
  production: true,
  apiBaseUrl: 'https://backend-jnjz.onrender.com/api',
  mediaBaseUrl: 'https://backend-jnjz.onrender.com',
  // À REMPLACER par la vraie clé de site Cloudflare Turnstile (dashboard Turnstile).
  // Pour l'instant : clé de TEST (le widget passe toujours → aucune protection réelle).
  turnstileSiteKey: '1x00000000000000000000AA',
  // Chatbot EN PAUSE en prod pour l'instant. Repasser à true pour le réactiver.
  chatbotEnabled: false,
  // Section « Appels d'offres » EN PAUSE en prod : clic → modale « bientôt
  // disponible » (pas la vraie page). Repasser à true pour la publier.
  appelsOffreEnabled: false,
  // Section « Actualités » EN PAUSE en prod : widget accueil, onglet /media et
  // pages /actualites masqués (routes absentes → 404). Repasser à true pour
  // lancer la rubrique sur le site public.
  actualitesEnabled: false,
  // MODE MAINTENANCE GLOBAL : true → TOUT le site public est redirigé vers la
  // page /maintenance (cf. maintenanceGuard). Désactivé : seuls les boutons qui
  // pointent déjà vers /maintenance (Nous soutenir, S'inscrire…) y mènent.
  maintenanceMode: false
};