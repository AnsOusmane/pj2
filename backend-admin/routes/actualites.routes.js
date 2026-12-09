const express = require('express');
const router = express.Router();
const { pool } = require('../db');
const { makeUpload } = require('../config/cloudinary');
const authMiddleware = require('../middleware/auth.middleware');
const requirePermission = require('../middleware/permission.middleware');
const { generateUniqueSlug } = require('../utils/slug');
const { z } = require('zod');

// ====================== UPLOAD CLOUDINARY ======================
// 50 Mo : plafond partagé entre images (quelques Mo en pratique) et vidéos
// (fichiers bien plus lourds) — même limite que videos.routes.js.
const upload = makeUpload('actualites', {
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if ((file.fieldname === 'thumbnail' || file.fieldname === 'images') && !file.mimetype.startsWith('image/')) {
      return cb(new Error('Format image invalide (jpg, png, webp uniquement)'), false);
    }
    if (file.fieldname === 'videos' && !file.mimetype.startsWith('video/')) {
      return cb(new Error('Fichier vidéo invalide'), false);
    }
    cb(null, true);
  }
});

const uploadFields = upload.fields([
  { name: 'thumbnail', maxCount: 1 },
  { name: 'images', maxCount: 10 },
  { name: 'videos', maxCount: 5 }
]);

// Ancré sur le début de l'URL : n'accepte que youtube.com/youtu.be comme hôte
// réel (même garde-fou que backend-admin/routes/videos.routes.js), pas une URL
// arbitraire contenant simplement ces mots ailleurs, qui serait injectée dans
// une iframe via bypassSecurityTrustResourceUrl côté front.
const YOUTUBE_URL_REGEX = /^https?:\/\/(www\.)?(youtube\.com\/(watch\?v=|embed\/|shorts\/)[\w-]{6,}|youtu\.be\/[\w-]{6,})(\?.*)?$/;
const youtubeUrlSchema = z.string().trim().regex(YOUTUBE_URL_REGEX, 'Lien YouTube invalide');

// ====================== VALIDATION ======================
const actualiteSchema = z.object({
  title: z.string().min(3, "Le titre doit contenir au moins 3 caractères"),
  content: z.string().min(10, "Le contenu doit contenir au moins 10 caractères"),
  link: z.string().url("Lien invalide").optional().or(z.literal('')),
  // Lien YouTube unique historique (toujours accepté pour compat), en plus de
  // video_urls (plusieurs liens, galerie façon Facebook).
  video_url: youtubeUrlSchema.optional().or(z.literal('')),
  // Envoyé par le front comme une chaîne JSON (tableau de liens YouTube).
  video_urls: z.string().optional().or(z.literal(''))
});

// Parse les liens YouTube supplémentaires (chaîne JSON) et renvoie le tableau
// validé, ou lève une réponse 400 via `res`. Renvoie null si une erreur a été
// envoyée (l'appelant doit alors s'arrêter).
function parseExtraVideoUrls(rawVideoUrls, res) {
  if (!rawVideoUrls) return [];
  let parsed;
  try {
    parsed = JSON.parse(rawVideoUrls);
  } catch {
    res.status(400).json({ success: false, message: 'video_urls invalide (JSON attendu)' });
    return null;
  }
  if (!Array.isArray(parsed)) {
    res.status(400).json({ success: false, message: 'video_urls doit être un tableau' });
    return null;
  }
  const out = [];
  for (const url of parsed) {
    const check = youtubeUrlSchema.safeParse(url);
    if (!check.success) {
      res.status(400).json({ success: false, message: `Lien YouTube invalide : ${url}` });
      return null;
    }
    out.push(check.data);
  }
  return out;
}

// Construit la galerie façon Facebook (images uploadées + vidéos uploadées +
// liens YouTube), dans l'ordre d'ajout.
function buildMedia(galleryImages, galleryVideos, extraVideoUrls) {
  return [
    ...galleryImages.map((url) => ({ type: 'image', url })),
    ...galleryVideos.map((url) => ({ type: 'video', url, source: 'upload' })),
    ...extraVideoUrls.map((url) => ({ type: 'video', url, source: 'youtube' }))
  ];
}

// ====================== GET MANAGE (admin) ======================
// Toutes les actualités, visibles ET masquées, pour la page de gestion.
router.get('/manage', authMiddleware, requirePermission('actualites-gestion'), async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM actualites ORDER BY published_at DESC NULLS LAST, id DESC'
    );
    res.json(result.rows);
  } catch (err) {
    console.error('Erreur GET actualites/manage:', err);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

// ====================== POST (création) ======================
router.post('/', authMiddleware, requirePermission('actualites'), uploadFields, async (req, res) => {
  try {
    const data = actualiteSchema.parse(req.body);

    const extraVideoUrls = parseExtraVideoUrls(data.video_urls, res);
    if (extraVideoUrls === null) return;

    const image_url = req.files?.['thumbnail'] ? req.files['thumbnail'][0].path : null;
    const galleryImages = (req.files?.['images'] || []).map((f) => f.path);
    const galleryVideos = (req.files?.['videos'] || []).map((f) => f.path);

    // Couverture + 1ère vidéo : conservées dans leurs colonnes historiques pour
    // compat (anciens enregistrements, éventuels autres usages de l'API).
    const video_url = data.video_url || extraVideoUrls[0] || null;
    const video = galleryVideos[0] || null;
    const media = buildMedia(galleryImages, galleryVideos, extraVideoUrls);

    // Slug unique, calculé une fois à la création puis jamais modifié (une URL
    // déjà partagée reste valide même si le titre est corrigé ensuite).
    const slug = await generateUniqueSlug(pool, data.title);

    const result = await pool.query(`
      INSERT INTO actualites (title, slug, content, image_url, video_url, video, media, link, published_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8, NOW())
      RETURNING *
    `, [data.title, slug, data.content, image_url, video_url, video, JSON.stringify(media), data.link]);

    res.status(201).json({
      success: true,
      message: 'Actualité créée avec succès',
      data: result.rows[0]
    });

  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ success: false, message: 'Données invalides', errors: err.errors });
    }
    console.error('Erreur POST actualites:', err);
    res.status(500).json({ success: false, message: 'Erreur lors de la création de l\'actualité' });
  }
});

// ====================== PUT (édition) ======================
// Corrige le titre, le contenu ou le lien d'une actualité, et permet de
// remplacer la couverture et/ou d'AJOUTER des médias à la galerie. Le slug
// (donc l'URL) n'est jamais modifié. La suppression d'un média déjà en ligne
// n'est pas gérée ici (recréer l'actualité si besoin).
router.put('/:id', authMiddleware, requirePermission('actualites-gestion'), uploadFields, async (req, res) => {
  try {
    const data = actualiteSchema.parse(req.body);

    const existing = await pool.query('SELECT * FROM actualites WHERE id = $1', [req.params.id]);
    if (existing.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Actualité introuvable' });
    }
    const row = existing.rows[0];

    const extraVideoUrls = parseExtraVideoUrls(data.video_urls, res);
    if (extraVideoUrls === null) return;

    // Couverture : remplacée seulement si une nouvelle image est envoyée.
    const image_url = req.files?.['thumbnail'] ? req.files['thumbnail'][0].path : row.image_url;
    const galleryImages = (req.files?.['images'] || []).map((f) => f.path);
    const galleryVideos = (req.files?.['videos'] || []).map((f) => f.path);

    // Galerie : on conserve l'existante et on y ajoute les nouveaux médias.
    const previousMedia = Array.isArray(row.media) ? row.media : [];
    const media = [...previousMedia, ...buildMedia(galleryImages, galleryVideos, extraVideoUrls)];

    // Colonnes historiques : garder la 1ère vidéo connue.
    const video_url = data.video_url || row.video_url || extraVideoUrls[0] || null;
    const video = row.video || galleryVideos[0] || null;

    const result = await pool.query(`
      UPDATE actualites
      SET title = $1, content = $2, link = $3, image_url = $4,
          video_url = $5, video = $6, media = $7::jsonb, updated_at = NOW()
      WHERE id = $8
      RETURNING *
    `, [data.title, data.content, data.link, image_url, video_url, video, JSON.stringify(media), req.params.id]);

    res.json({ success: true, message: 'Actualité mise à jour', data: result.rows[0] });

  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ success: false, message: 'Données invalides', errors: err.errors });
    }
    console.error('Erreur PUT actualites:', err);
    res.status(500).json({ success: false, message: 'Erreur lors de la mise à jour' });
  }
});

// ====================== PATCH /:id/active (afficher/masquer) ======================
router.patch('/:id/active', authMiddleware, requirePermission('actualites-gestion'), async (req, res) => {
  try {
    const is_active = req.body?.is_active === true || req.body?.is_active === 'true';
    const result = await pool.query(
      `UPDATE actualites SET is_active = $1, updated_at = NOW() WHERE id = $2 RETURNING *`,
      [is_active, req.params.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Actualité introuvable' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Erreur PATCH actualites/active:', err);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

// ====================== DELETE /:id (suppression définitive) ======================
router.delete('/:id', authMiddleware, requirePermission('actualites-gestion'), async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM actualites WHERE id = $1 RETURNING id', [req.params.id]);
    if (result.rowCount === 0) {
      return res.status(404).json({ success: false, message: 'Actualité introuvable' });
    }
    res.json({ success: true, message: 'Actualité supprimée' });
  } catch (err) {
    console.error('Erreur DELETE actualites:', err);
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

module.exports = router;
