// Création/édition (POST/PUT/PATCH/DELETE) déplacée vers
// backend-admin/routes/actualites.routes.js — voir le plan de séparation admin.
// Ce fichier ne sert que la lecture publique (site vitrine).
const express = require('express');
const router = express.Router();
const { pool } = require('../db');

// Colonnes exposées publiquement (jamais is_active ni les champs internes).
const PUBLIC_COLUMNS =
  'id, title, slug, content, image_url, video_url, video, media, link, published_at, created_at, updated_at';

// GET ALL → Public : uniquement les actualités visibles, plus récentes d'abord.
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT ${PUBLIC_COLUMNS}
      FROM actualites
      WHERE is_active = true
      ORDER BY published_at DESC NULLS LAST, id DESC
    `);
    res.json(result.rows);
  } catch (error) {
    console.error('Erreur GET actualites:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

// GET ONE → Public : une actualité par son slug. Alimente la page
// /actualites/:slug et son pré-rendu au build (page HTML propre pour Google et
// les aperçus de partage WhatsApp/Facebook). 404 si inconnue ou masquée.
router.get('/:slug', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT ${PUBLIC_COLUMNS} FROM actualites WHERE slug = $1 AND is_active = true LIMIT 1`,
      [req.params.slug]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Actualité introuvable' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error('Erreur GET actualite:', error);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

module.exports = router;
