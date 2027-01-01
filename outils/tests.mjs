import test from 'node:test';
import assert from 'node:assert/strict';
import { esc, lienSur, simplifier, aujourdhui, trier, dateLisible, versIcs } from '../js/outils.js';
import { verifier, lireContenus } from './verifier.mjs';

test('les contenus publiés sont valides', () => {
  const { contenus, erreurs } = lireContenus();
  assert.deepEqual(erreurs, []);
  assert.deepEqual(verifier(contenus), []);
});

test('le vérificateur signale dates, doublons et photos absentes', () => {
  const { contenus } = lireContenus();
  const e = { id: 'x', titre: 'X', type: 'Atelier', debut: '2027-02-30', heure: '25:00', lieu: 'K', resume: 'r', photo: 'a.jpg' };
  const r = verifier({ ...contenus, evenements: { evenements: [e, e], rendezVous: [] } }, () => false).join('\n');
  for (const m of ['AAAA-MM-JJ', '20:30', 'deux fois', 'a.jpg']) assert.ok(r.includes(m), m);
});

test('un événement reste à venir jusqu\'à son dernier jour', () => {
  const l = [{ id: 'b', debut: '2027-03-01' }, { id: 'a', debut: '2027-01-01', fin: '2027-01-03' }, { id: 'c', debut: '2026-12-31' }];
  const t = trier(l, '2027-01-03');
  assert.deepEqual(t.aVenir.map((e) => e.id), ['a', 'b']);
  assert.deepEqual(t.passes.map((e) => e.id), ['c']);
});

test('dates en français et jour de Dakar', () => {
  assert.equal(dateLisible({ debut: '2026-11-21', heure: '20:30' }), 'Samedi 21 novembre 2026, 20 h 30');
  assert.equal(dateLisible({ debut: '2025-12-24', fin: '2025-12-27' }), 'Du 24 décembre 2025 au 27 décembre 2025');
  assert.equal(aujourdhui(new Date('2027-01-01T23:30:00Z')), '2027-01-01');
});

test('fichier calendrier', () => {
  const e = { id: 'x', titre: 'Conte, danse', debut: '2027-01-31', lieu: 'Kaffrine', resume: 'a;b' };
  assert.match(versIcs(e), /DTSTART;VALUE=DATE:20270131\r\nDTEND;VALUE=DATE:20270201/);
  assert.match(versIcs(e), /SUMMARY:Conte\\, danse/);
  assert.match(versIcs({ ...e, heure: '20:30' }), /DTSTART:20270131T203000Z/);
});

test('textes et liens sûrs', () => {
  assert.equal(esc('<b a="1">'), '&lt;b a=&quot;1&quot;&gt;');
  assert.equal(lienSur('javascript:alert(1)'), '');
  assert.equal(simplifier('Pène Été'), 'pene ete');
});
