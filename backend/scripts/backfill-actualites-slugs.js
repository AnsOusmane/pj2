'use strict';
// Re-génère de jolis slugs (accents translittérés) pour les actualités déjà en
// base. La migration 015 pose un slug approximatif en SQL ; ce script le
// remplace par le même slug que celui calculé à la création d'une actualité.
//
// Usage : node backend/scripts/backfill-actualites-slugs.js
//   --force    retraite aussi les slugs déjà « propres » (sinon seuls les slugs
//              de repli type « actualite » / suffixés par l'id sont régénérés).
//
// Idempotent et sans risque : ne touche que la colonne slug, garde l'unicité.
require('dotenv').config();
const { pool } = require('../db');
const { slugify } = require('../utils/slug');

const FORCE = process.argv.includes('--force');

(async () => {
  const { rows } = await pool.query('SELECT id, title, slug FROM actualites ORDER BY id');
  const used = new Set(rows.map((r) => r.slug).filter(Boolean));

  let changed = 0;
  for (const row of rows) {
    const looksRaw = !row.slug || row.slug === 'actualite' || /-\d+$/.test(row.slug);
    if (!FORCE && !looksRaw) continue;

    const base = slugify(row.title);
    let candidate = base;
    let n = 1;
    used.delete(row.slug); // libère l'ancien pour éviter une fausse collision avec soi-même
    while (used.has(candidate)) {
      n += 1;
      candidate = `${base}-${n}`;
    }
    used.add(candidate);

    if (candidate !== row.slug) {
      await pool.query('UPDATE actualites SET slug = $1 WHERE id = $2', [candidate, row.id]);
      console.log(`#${row.id} : ${row.slug || '(vide)'} -> ${candidate}`);
      changed += 1;
    }
  }

  console.log(`Terminé : ${changed} slug(s) mis à jour sur ${rows.length} actualité(s).`);
  await pool.end();
})().catch((err) => {
  console.error('Erreur backfill slugs:', err);
  process.exit(1);
});
