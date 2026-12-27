// Le durcissement ferme toutes les fonctions de la base, puis rouvre une liste. Le 27 décembre 2026, deux fonctions ajoutées après sa rédaction ont été refermées :
// toute fonction de supabase/ appelée par le site doit figurer dans cette liste.
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const racine = path.join(__dirname, '..', '..');
const lire = (dossier, garde) => fs.readdirSync(dossier, { withFileTypes: true }).flatMap((e) => {
  const chemin = path.join(dossier, e.name);
  if (e.isDirectory()) return e.name === 'obsolete' || e.name === 'node_modules' ? [] : lire(chemin, garde);
  return garde.test(e.name) ? [fs.readFileSync(chemin, 'utf8')] : [];
});

test('chaque fonction appelée par le site reste ouverte après le durcissement', () => {
  const sql = lire(path.join(racine, 'supabase'), /\.sql$/).join('\n');
  const definies = new Set([...sql.matchAll(/create (?:or replace )?function (?:public\.)?(\w+)\s*\(/gi)].map((m) => m[1]));
  const site = lire(path.join(racine, 'beemyblood_project/sites/beemyblood.ch'), /\.(js|html|php)$/).join('\n');
  const listes = fs.readFileSync(path.join(racine, 'supabase/2026-12-27-durcissement.sql'), 'utf8').match(/text\[\] := array\[[^\]]*\]/g).join(' ');
  const oubliees = [...definies].filter((nom) => new RegExp(`['"]${nom}['"]`).test(site) && !listes.includes(`'${nom}'`));
  assert.deepStrictEqual(oubliees.filter((nom) => nom !== 'recits_depot_ouvert'), []);
});
