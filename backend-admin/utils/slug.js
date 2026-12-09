'use strict';

// Génère la fin d'URL d'une actualité (/actualites/<slug>) à partir de son
// titre : accents translittérés (é → e), minuscules, espaces et ponctuation
// remplacés par des tirets. Borné à 80 caractères pour des URL raisonnables.
function slugify(input) {
  const base = String(input == null ? '' : input)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '') // retire les diacritiques (accents)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-') // tout le reste → tiret
    .replace(/^-+|-+$/g, '') // pas de tiret en tête/fin
    .slice(0, 80)
    .replace(/-+$/, ''); // ni de tiret laissé par la coupe à 80
  return base || 'actualite';
}

// Renvoie un slug unique dans la table : si `base` est déjà pris, suffixe -2, -3…
// `excludeId` : id à ignorer dans la recherche de collision (utile pour un futur
// renommage ; aujourd'hui le slug n'est jamais modifié après création).
async function generateUniqueSlug(pool, title, { table = 'actualites', excludeId = null } = {}) {
  const base = slugify(title);
  let candidate = base;
  let n = 1;
  // Boucle bornée en pratique (très peu de collisions à 1-2 publications/jour) :
  // s'arrête dès qu'un slug libre est trouvé.
  // eslint-disable-next-line no-constant-condition
  while (true) {
    const sql = excludeId
      ? `SELECT 1 FROM ${table} WHERE slug = $1 AND id <> $2 LIMIT 1`
      : `SELECT 1 FROM ${table} WHERE slug = $1 LIMIT 1`;
    const params = excludeId ? [candidate, excludeId] : [candidate];
    const { rowCount } = await pool.query(sql, params);
    if (rowCount === 0) return candidate;
    n += 1;
    candidate = `${base}-${n}`;
  }
}

module.exports = { slugify, generateUniqueSlug };
