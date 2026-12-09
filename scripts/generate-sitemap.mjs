// Génère le sitemap déployé : reprend les URL statiques de public/sitemap.xml et
// y ajoute /actualites ainsi qu'une entrée par article (récupérés via l'API).
// Écrit le résultat dans dist/pj2/browser/sitemap.xml (écrase la copie statique).
//
// Lancé après `ng build` (cf. package.json). Sans réseau ou en cas d'échec, le
// build n'est PAS interrompu : la copie statique reste en place, simplement sans
// les URL d'articles (ajoutées au prochain build réussi).
//
// Base de l'API : 1er argument CLI, sinon SITEMAP_API_BASE, sinon le défaut
// ci-dessous. build:staging passe l'URL de backend-staging (le backend public
// réel qui sert sencsu.sn). Origine du site : SITEMAP_SITE_URL, défaut sencsu.sn.
import { readFile, writeFile, access } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE_URL = (process.env.SITEMAP_SITE_URL || 'https://sencsu.sn').replace(/\/+$/, '');
const API_BASE = (process.argv[2] || process.env.SITEMAP_API_BASE || 'https://backend-jnjz.onrender.com/api').replace(/\/+$/, '');

const SOURCE = join(ROOT, 'public', 'sitemap.xml');
const OUTPUT = join(ROOT, 'dist', 'pj2', 'browser', 'sitemap.xml');

function xmlEscape(s) {
  return String(s).replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' }[c]));
}

async function fetchArticles() {
  const url = `${API_BASE}/actualites`;
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 60000);
      const res = await fetch(url, { signal: controller.signal });
      clearTimeout(timer);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      return (Array.isArray(data) ? data : []).filter((a) => a && a.slug);
    } catch (err) {
      console.warn(`[sitemap] API tentative ${attempt}/2 échouée : ${err.message}`);
    }
  }
  return null; // échec : on ne touchera pas à la copie statique
}

async function main() {
  try {
    await access(OUTPUT);
  } catch {
    console.warn(`[sitemap] ${OUTPUT} introuvable (build non fait ?) — rien à générer.`);
    return;
  }

  const articles = await fetchArticles();
  if (articles === null) {
    console.warn('[sitemap] articles indisponibles : sitemap statique conservé tel quel.');
    return;
  }

  const base = await readFile(SOURCE, 'utf8');

  // Bloc d'URL actualités : la page liste /actualites + une URL par article
  // (lastmod connu). La liste n'est plus dans public/sitemap.xml (rubrique en
  // pause en prod) : on l'ajoute ici, donc uniquement aux builds avec actualités.
  const lines = [`  <url><loc>${SITE_URL}/actualites</loc></url>`];
  for (const a of articles) {
    const lastmod = a.updated_at || a.published_at;
    const d = lastmod ? String(lastmod).slice(0, 10) : null;
    lines.push(
      `  <url><loc>${SITE_URL}/actualites/${xmlEscape(a.slug)}</loc>` +
        (d ? `<lastmod>${d}</lastmod>` : '') +
        `</url>`
    );
  }
  const block = `  <!-- Actualités : générées au build par scripts/generate-sitemap.mjs -->\n${lines.join('\n')}\n`;

  const out = base.replace('</urlset>', `${block}</urlset>`);
  await writeFile(OUTPUT, out, 'utf8');
  console.log(`[sitemap] ${articles.length} article(s) + /actualites ajoutés → ${OUTPUT}`);
}

main().catch((err) => {
  // Jamais bloquant pour le build.
  console.warn('[sitemap] échec non bloquant :', err.message);
});
