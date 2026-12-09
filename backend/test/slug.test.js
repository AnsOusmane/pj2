const test = require('node:test');
const assert = require('node:assert/strict');
const { slugify, generateUniqueSlug } = require('../utils/slug');

test('slugify: translittère les accents et met en minuscules', () => {
  assert.equal(slugify('Cérémonie de passation à la SEN-CSU'), 'ceremonie-de-passation-a-la-sen-csu');
});

test('slugify: remplace ponctuation et espaces multiples par un seul tiret', () => {
  assert.equal(slugify("Tivaouane : plus de 3 000 personnes enrôlées !"), 'tivaouane-plus-de-3-000-personnes-enrolees');
});

test('slugify: pas de tiret en tête ni en fin', () => {
  assert.equal(slugify('  --Bonjour--  '), 'bonjour');
});

test('slugify: titre sans caractère exploitable → repli', () => {
  assert.equal(slugify('???'), 'actualite');
  assert.equal(slugify(''), 'actualite');
  assert.equal(slugify(null), 'actualite');
});

test('slugify: borné à 80 caractères, sans tiret final résiduel', () => {
  const s = slugify('mot '.repeat(50));
  assert.ok(s.length <= 80);
  assert.ok(!s.endsWith('-'));
});

test('generateUniqueSlug: renvoie le slug de base s\'il est libre', async () => {
  const fakePool = { query: async () => ({ rowCount: 0 }) };
  assert.equal(await generateUniqueSlug(fakePool, 'Visite du DG'), 'visite-du-dg');
});

test('generateUniqueSlug: suffixe -2, -3… en cas de collision', async () => {
  const taken = new Set(['visite-du-dg', 'visite-du-dg-2']);
  const fakePool = {
    query: async (_sql, params) => ({ rowCount: taken.has(params[0]) ? 1 : 0 }),
  };
  assert.equal(await generateUniqueSlug(fakePool, 'Visite du DG'), 'visite-du-dg-3');
});
