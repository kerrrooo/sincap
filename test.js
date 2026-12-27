// Çalıştır: node test.js
const a = require('assert'), L = require('./logic.js'), { PROGRAM: P } = require('./data.js'), { TERMS } = require('./terms.js');
const en = t => t.i === undefined ? t.t : P[t.i][2];

// Terimler
a.equal(TERMS.length, 75);
a.equal(new Set(TERMS.map(t => t.en)).size, 75);
for (const t of TERMS) for (const f of ['s', 'en', 'say', 'tr', 'def', 'note', 'ex']) a.ok(t[f], t.en + ' ' + f);
for (const t of TERMS) a.ok(t.ex.toLowerCase().includes(t.en.toLowerCase().replace(/s$/, '')), t.en + ' cümlede yok');

// Her videonun gerçek adresi var
const { VIDEOS } = require('./videos.js');
for (const p of P) for (const w of p[4]) a.ok(VIDEOS[w]?.length && VIDEOS[w].every(v => /^[\w-]{11}$/.test(v[0]) && v.every(Boolean)), w);

// İlk gün ve planında giden her gün programla aynı
a.deepEqual(L.plan(P, {}, '2027-01-04').map(en), ['cards', 'Prokaryotic vs eukaryotic cells', 'Atomic structure & periodic table', 'questions', 'mistakes']);
let done = {};
for (let k = '2027-01-04'; k <= '2027-09-30'; k = L.add(k, 1)) {
  const plan = L.plan(P, done, k);
  a.ok(plan.length >= 2, k);
  for (const t of plan) if (t.t === 'block') { a.equal(P[t.i][0], k); done[t.i] = 1; }
}
// Bir gün kaçınca konu ertesi güne kalır, cumartesi telafi eder
done = {};
a.equal(en(L.plan(P, done, '2027-01-05')[1]), 'Prokaryotic vs eukaryotic cells');
P.forEach((r, i) => { if (r[0] < '2027-01-08') done[i] = 1; });
const late = P.map((r, i) => i).filter(i => P[i][0] === '2027-01-08');
a.deepEqual(L.plan(P, done, '2027-01-09').filter(t => t.t === 'block').map(t => t.i), late);
a.equal(L.plan(P, {}, '2027-01-24')[0].t, 'exam');

// Kartlar
a.deepEqual([0, 1, 2].map(g => L.nextInterval(0, g)), [0, 1, 3]);
a.equal(L.nextInterval(3, 2), 7);
a.equal(L.nextInterval(100, 2), 120);
a.deepEqual(L.session(TERMS, {}, '2027-01-04', 5), TERMS.slice(0, 5).map(t => t.en));
a.deepEqual(L.session(TERMS, { atom: { iv: 1, due: '2027-01-05' } }, '2027-01-04', 0), []);

// Yanlışlar 3, 10, 30 gün
let m = { step: 0, due: '2027-01-07' };
m = L.gradeMistake(m, '2027-01-07', true); a.equal(m.due, '2027-01-17');
a.equal(L.gradeMistake(m, '2027-01-17', false).due, '2027-01-20');
m = L.gradeMistake(m, '2027-01-17', true); a.equal(m.due, '2027-02-16');
a.equal(L.gradeMistake(m, '2027-02-16', true).due, null);

// Seri: bir boş gün sayılmaz, iki boş gün bozar
const log = {}; for (const d of ['04', '05', '07', '08']) log['2027-01-' + d] = { n: 1 };
a.equal(L.streak(log, '2027-01-09'), 4);
a.equal(L.streak({ '2027-01-04': { n: 1 }, '2027-01-07': { n: 1 } }, '2027-01-07'), 1);
console.log('Hepsi tamam');
