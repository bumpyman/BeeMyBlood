'use strict';
/* Espace receveur : compteur de prises du traitement chélateur. Lancé à l'heure de Zurich, où l'heure change deux fois par an. */
process.env.TZ = 'Europe/Zurich';
const test = require('node:test');
const assert = require('node:assert/strict');
const { charger } = require('../outils/charger.js');

const JOUR = 86400000;
const suite = (fin, n) => Array.from({ length: n }, (_, i) => new Date(Date.parse(fin) - i * JOUR).toISOString().slice(0, 10));
const suivi = (maintenant) => charger('receiver/mon-suivi.js', ['serieJours', 'jourAvant', 'auj'], { maintenant });

for (const jour of ['2026-07-15', '2026-10-27', '2026-10-25', '2026-03-31', '2027-01-02', '2028-03-01']) {
  test(`dix prises de suite au ${jour} : dix jours consécutifs`, () => {
    const s = suivi(jour + 'T08:00:00');
    assert.equal(s.auj(), jour);
    assert.equal(s.serieJours(suite(jour, 10)), 10);
    assert.deepEqual(Array.from({ length: 7 }, (_, i) => s.jourAvant(i)), suite(jour, 7));
  });
}
test('un oubli interrompt la série, la prise du jour peut encore manquer', () => {
  const s = suivi('2026-10-27T08:00:00');
  const prises = suite('2026-10-27', 10);
  assert.equal(s.serieJours(prises.filter((d) => d !== '2026-10-25')), 2);
  assert.equal(s.serieJours(prises.slice(1)), 9);
  assert.equal(s.serieJours([]), 0);
});
test('juste après minuit, la date est celle de la personne', () => {
  assert.equal(suivi('2026-07-15T00:30:00').auj(), '2026-07-15');
});
