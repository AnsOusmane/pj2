-- 015 — Page par actualité (SEO) : chaque actualité reçoit une URL propre.
--
-- Ajoute :
--   - slug       : fin d'URL unique (/actualites/<slug>), générée depuis le titre
--                  à la création et jamais modifiée ensuite (liens partagés stables) ;
--   - is_active  : visibilité sur le site public (masquer sans supprimer) ;
--   - updated_at : date de dernière modification (dateModified du JSON-LD NewsArticle).
--
-- À APPLIQUER AVANT de déployer la nouvelle version du backend public : celui-ci
-- lit désormais ces colonnes (SELECT ... slug ..., WHERE is_active = true).

ALTER TABLE actualites ADD COLUMN IF NOT EXISTS slug       TEXT;
ALTER TABLE actualites ADD COLUMN IF NOT EXISTS is_active  BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE actualites ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP;

-- Backfill des lignes existantes : slug depuis le titre, accents translittérés
-- (é→e, à→a…) via l'extension unaccent → URL propres. Les nouvelles actualités
-- créées via l'admin utilisent la même logique (backend-admin/utils/slug.js).
-- Si unaccent n'est pas disponible : retirer la ligne CREATE EXTENSION et
-- remplacer lower(unaccent(title)) par lower(title) (accents alors retirés).
CREATE EXTENSION IF NOT EXISTS unaccent;
UPDATE actualites
SET slug = NULLIF(trim(both '-' from regexp_replace(lower(unaccent(title)), '[^a-z0-9]+', '-', 'g')), '')
WHERE slug IS NULL;

-- Titre sans aucun caractère ASCII exploitable : slug de repli.
UPDATE actualites SET slug = 'actualite' WHERE slug IS NULL OR slug = '';

-- Unicité : suffixe par l'id toute ligne dont le slug entre en collision.
UPDATE actualites a
SET slug = a.slug || '-' || a.id
WHERE EXISTS (
  SELECT 1 FROM actualites b WHERE b.slug = a.slug AND b.id < a.id
);

CREATE UNIQUE INDEX IF NOT EXISTS actualites_slug_key ON actualites (slug);
ALTER TABLE actualites ALTER COLUMN slug SET NOT NULL;
