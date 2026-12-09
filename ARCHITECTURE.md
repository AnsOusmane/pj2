# Architecture du projet — SenCSU (pj2)

Vue d'ensemble des grandes lignes de l'architecture : une application web composée
d'un **frontend Angular (pré-rendu statique)** et d'une **API backend Express/PostgreSQL**.

```
pj2/
├── src/            → Frontend Angular 20 (pré-rendu statique + hydratation)
├── backend/        → API Express (Node, CommonJS)
└── dist/           → Build de production (frontend)
```

---

## 1. Frontend — Angular 20 (`src/`)

- **Framework** : Angular 20 (standalone components) avec **pré-rendu statique
  (SSG) + hydratation** : `outputMode: "static"` dans [angular.json](angular.json),
  routes dans [app.routes.server.ts](src/app/app.routes.server.ts),
  `provideClientHydration()` dans [app.config.ts](src/app/app.config.ts).
  - Au `ng build`, chaque route publique est rendue en HTML
    (`dist/pj2/browser/<route>/index.html`) : la page s'affiche avant le JS.
    `index.csr.html` = coquille vide pour les URL non pré-rendues.
  - **Aucun appel API au build** ([skip-on-server.interceptor.ts](src/app/interceptors/skip-on-server.interceptor.ts)) :
    les données (communiqués, vidéos…) sont chargées par le navigateur.
    Le contenu statique (textes, pages programmes) n'est mis à jour qu'au
    prochain build/déploiement — comme avant.
    - **Exception : les actualités.** Les GET vers `/actualites` passent au
      pré-rendu, pour que chaque page `/actualites/:slug` soit figée en HTML
      avec son contenu (titre, résumé, image, JSON-LD) — indispensable au
      référencement et aux aperçus de partage WhatsApp/Facebook, qui n'exécutent
      pas le JS. Les slugs à pré-rendre sont listés par `getPrerenderParams`
      ([app.routes.server.ts](src/app/app.routes.server.ts)), qui interroge
      l'API ; en cas d'échec le build réussit sans page article (servies alors
      en 200 par `.htaccess`, cf. ci-dessous). Chaque publication doit donc
      déclencher une reconstruction + un redéploiement.
  - Code exécuté au pré-rendu : pas de `window`/`document`/`localStorage` hors
    `isPlatformBrowser`, et les minuteurs récurrents (`setInterval`) doivent
    tourner hors zone Angular (cf. [header.ts](src/app/header/header.ts)).
  - Pas de `withEventReplay()` : cause un double traitement des clics (voir le
    commentaire dans app.config.ts).
- **Référencement** : [seo.service.ts](src/app/services/seo.service.ts),
  appelé à chaque navigation (et au pré-rendu) depuis app.ts, pose la meta
  description, l'URL canonique (`https://sencsu.sn/<route>`), les balises de
  partage `og:*` et `noindex` à partir des `title`/`data` de chaque route
  (`data.noindex: true` pour exclure une page). Balises communes, image de
  partage (`public/og-image.jpg`) et fiche schema.org de l'agence :
  [index.html](src/index.html) ; fiches des services régionaux : ajoutées par
  la page `/nos-services-regionaux` ; fiche `NewsArticle` par actualité : posée
  par la page `/actualites/:slug`. `public/sitemap.xml` liste les pages statiques
  à la main (ajout/retrait de pages) ; les URL d'articles `/actualites/<slug>`
  y sont ajoutées **au build** par [scripts/generate-sitemap.mjs](scripts/generate-sitemap.mjs)
  (lancé après `ng build`, cf. package.json), qui écrit le sitemap final dans
  `dist/pj2/browser/`. Les sections « en rédaction » (Espace média, Publications)
  sont en `noindex` et hors sitemap jusqu'à leur publication (cf. commentaire
  dans app.routes.ts). Les actualités ont, elles, leur page publique dédiée
  (`/actualites` et `/actualites/:slug`, indexables) ; `/media` reste `noindex`. Un lien vers une vraie page s'écrit
  `<a routerLink="/…">` (Google suit les liens, pas les
  `<button (click)="router.navigate…">`) ; les boutons restent pour les
  actions (modales, page maintenance, section derrière un drapeau).
- **Routing** : centralisé dans [app.routes.ts](src/app/app.routes.ts).
  - Routes publiques : pages institutionnelles/programmes (accueil, médias,
    communiqués, décrets, rapports, guides, services régionaux, programmes
    de santé — `zero-cinq-ans`, `plan-sesame`, `dialyse`, etc.).
  - Espace `/admin` : protégé par `AuthGuard`, avec sous-routes "form" pour
    chaque entité de contenu (actualités, newsletters, décrets, vidéos,
    témoignages, banque d'images, offres d'emploi…) + gestion des
    utilisateurs (`users`, `user-create-form`, `user-edit/:id`).

### Couche d'accès aux données
- **Services HTTP** (`src/app/services/*.service.ts`) : un service par
  entité métier (actualites, communiques, decrets, videos, testimonials,
  guides, audit-manuals, official-reports, offres-emploi, newsletters,
  images-bank, users, auth…), chacun consommant l'API REST du backend.
- **Configuration d'environnement** (`src/environments/`) :
  - `environment.ts` (dev) → API sur `http://localhost:3000/api`
  - `environment.prod.ts` (prod) → API sur Render
    (`https://sencsu-backend.onrender.com`)

### Sécurité côté client
- **AuthInterceptor** ([interceptors/auth.interceptor.ts](src/app/interceptors/auth.interceptor.ts)) :
  ajoute le token JWT en `Authorization: Bearer` sur les requêtes sortantes.
- **Guards** :
  - `AuthGuard` → bloque `/admin` si non connecté (redirige vers `/login`).
  - `AdminGuard` / `AdminOnlyGuard` → réservent certaines actions au rôle `admin`.
- L'état utilisateur courant est exposé via `AuthService.currentUser$`.

### Déploiement
- `sencsu.sn` est servi par **Apache** : déployer **tout** le contenu de
  `dist/pj2/browser/` (sous-dossiers des pages, `index.csr.html` et
  `.htaccess` compris). Les règles de [public/.htaccess](public/.htaccess)
  servent `/media` → `media/index.html` sans redirection ; une actualité pas
  encore pré-rendue (publiée depuis le dernier build) `/actualites/<slug>` est
  servie en **200** avec `index.csr.html` (règle « 3bis », le temps du prochain
  build) ; toute autre URL répond **404** avec `index.csr.html` comme contenu
  (`ErrorDocument`), qui affiche la page « Page introuvable » (route `**`).
- Ancienne config **Vercel** ([vercel.json](src/vercel.json), `.vercel/`) :
  rewrite SPA vers `/index.html`, à adapter (`/index.csr.html`) si Vercel sert
  encore ce front.

---

## 2. Backend — API Express (`backend/`)

Point d'entrée : [server.js](backend/server.js) (Node, CommonJS, module
principal `main: server.js`).

### Sécurité (middlewares globaux)
- **helmet** : CSP stricte, HSTS, anti-clickjacking (`X-Frame-Options: deny`).
- **cors** : whitelist d'origines (`localhost:4200`, `sencsu.sn`,
  `pj2-gr26.vercel.app`) avec `credentials: true`.
- **cookie-parser** : lecture du cookie `auth_token` (JWT httpOnly).
- **express-rate-limit** : 150 req / 15 min sur `/api/*`, 12 req / h sur
  `/api/auth/*` (anti brute-force).
- Limite de payload JSON/urlencoded à `10kb`.

### Authentification
- [routes/auth.routes.js](backend/routes/auth.routes.js) :
  - `POST /api/auth/login` → vérifie email/mot de passe (bcrypt), génère un
    JWT (`jsonwebtoken`, expiration 8h) et le pose dans un **cookie httpOnly**
    (`auth_token`).
- [middleware/auth.js](backend/middleware/auth.js) : vérifie le JWT (cookie
  prioritaire, fallback Bearer token) et injecte `req.user` (id, email, role).
- Gestion des rôles `user` / `admin` via [routes/users.routes.js](backend/routes/users.routes.js)
  (CRUD utilisateurs réservé aux admins, validation `zod`).

### Routes métier (CRUD par entité)
Toutes montées sous `/api/...` dans `server.js` :

| Route             | Fichier                                  |
|-------------------|-------------------------------------------|
| `/api/communiques`| communiques.routes.js |
| `/api/newsletters`| newsletters.routes.js |
| `/api/decrets`    | decrets.routes.js |
| `/api/images-bank`| images-bank.routes.js |
| `/api/official-reports` | official-reports.routes.js |
| `/api/guides`     | guides.routes.js |
| `/api/audit-manuals` | audit-manuals.routes.js |
| `/api/offres-emploi` | offres-emploi.routes.js |
| `/api/auth`       | auth.routes.js |
| `/api/users`      | users.routes.js |
| `/api/testimonials` | testimonials.routes.js |
| `/api/actualites` | actualites.routes.js |
| `/api/videos`     | videos.routes.js |

Chaque route suit le même patron (ex. [actualites.routes.js](backend/routes/actualites.routes.js)) :
- `GET /` public (lecture en base, sans auth).
- `POST/PUT/DELETE` protégés par `authMiddleware` (+ `adminOnly` pour `users`).
- Validation des entrées avec **zod**.
- Upload de fichiers/images via **multer** (stockage disque dans
  `backend/uploads/<entite>/`, servi statiquement via `/uploads` et
  `/storage/uploads`).

> Note : `contact.routes.js` et `rapportsofficiels.routes.js` existent dans
> `backend/routes/` mais ne sont pas montés dans `server.js` (routes
> non utilisées / probablement legacy).

### Base de données
- **PostgreSQL (Neon)** via le driver `pg`, pool de connexions configuré
  dans [db.js](backend/db.js) (SSL, max 20 connexions, timeouts).
- `db_ancien.js` contient l'ancienne configuration MySQL, commentée
  (migration MySQL → PostgreSQL/Neon).

### Déploiement
- Backend déployé sur **Render** (cf. `apiBaseUrl` de production côté
  frontend).

---

## 3. Flux global

```
Navigateur ──(HTML pré-rendu + JS Angular)──> sencsu.sn (Apache)
        │
        ▼  fetch /api/* (cookie JWT httpOnly + Bearer fallback)
Express API (Render) ── helmet/cors/rate-limit/zod ──> PostgreSQL (Neon)
        │
        ▼
   /uploads (fichiers statiques : images, miniatures, PDF…)
```

- **Authentification** : login → JWT en cookie httpOnly → `AuthInterceptor`
  ajoute aussi le header `Authorization` → `authMiddleware` valide côté API
  → rôle `admin`/`user` contrôle l'accès aux opérations d'écriture.
- **Contenu** : chaque module de contenu (actualités, communiqués, décrets,
  vidéos, témoignages, guides, manuels d'audit, rapports officiels, banque
  d'images, newsletters, offres d'emploi) suit le même schéma
  **table PostgreSQL ↔ route Express ↔ service Angular ↔ formulaire admin**.
