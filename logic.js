'use strict';
const L = {
  key: d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`,
  add(k, n) { const [y, m, d] = k.split('-').map(Number); return L.key(new Date(y, m - 1, d + n)); },
  diff: (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5),
  dow(k) { const [y, m, d] = k.split('-').map(Number); return (new Date(y, m - 1, d).getDay() + 6) % 7; },

  SUBJECTS: ['Biyoloji', 'Kimya', 'Fizik', 'Matematik'],
  isBlock: r => L.SUBJECTS.includes(r[1]) && !r[7],

  // Yapılmamış bloklar sırasıyla. Kaçan konu kendiliğinden bir sonraki güne kalır.
  pending: (P, done, bio) => P.map((r, i) => i).filter(i => L.isBlock(P[i]) && !done[i] && (P[i][1] === 'Biyoloji') === bio),
  overdue: (P, done, k) => P.map((r, i) => i).filter(i => L.isBlock(P[i]) && !done[i] && P[i][0] < k),

  plan(P, done, k) {
    const rows = P.map((r, i) => i).filter(i => P[i][0] === k), kind = t => rows.find(i => P[i][1] === t);
    const cards = { t: 'cards' }, mistakes = { t: 'mistakes' }, block = i => ({ t: 'block', i });
    const exam = kind('Deneme'), review = kind('Tekrar');
    if (exam !== undefined) return [{ t: 'exam', i: exam }, mistakes];
    if (review !== undefined) return [cards, { t: 'questions', n: '10', from: [] }, mistakes];
    const w = L.dow(k);
    if (w === 6) return [cards, { t: 'test', n: rows.length ? P[rows[0]][6].match(/\d+/)[0] : '20' }, mistakes, { t: 'week' }];
    if (w === 5) {
      const late = L.overdue(P, done, k).slice(0, 2);
      return [cards, { t: 'questions', n: '20', timed: true, from: [] }, ...(late.length ? late.map(block) : [{ t: 'weak' }]), mistakes];
    }
    const blocks = [true, false].map(bio => {
      const next = L.pending(P, done, bio)[0];
      return next !== undefined ? next : rows.find(i => P[i][7] && (P[i][1] === 'Biyoloji') === bio);
    }).filter(i => i !== undefined);
    return blocks.length ? [cards, ...blocks.map(block), { t: 'questions', n: '10-15', from: blocks }, mistakes] : [cards, mistakes];
  },

  // iv: gün cinsinden aralık
  nextInterval(iv, grade) {
    if (grade === 0) return 0;
    if (grade === 1) return Math.max(1, Math.round(iv * 1.2));
    return Math.min(120, iv < 1 ? 3 : Math.ceil(iv * 2.2));
  },
  // Birikirse en eski 25 kart gelir, kalanlar sonraki günlere kalır.
  session(terms, cards, k, newLeft) {
    const due = terms.filter(t => cards[t.en] && cards[t.en].due <= k).sort((a, b) => cards[a.en].due < cards[b.en].due ? -1 : 1).slice(0, 25);
    return due.concat(terms.filter(t => !cards[t.en]).slice(0, Math.max(0, newLeft))).map(t => t.en);
  },

  STEPS: [3, 10, 30],
  // step: kaç tekrar geçti. 3 olunca biter.
  gradeMistake(m, k, ok) {
    const step = ok ? m.step + 1 : 0;
    return { ...m, step, due: step < 3 ? L.add(k, L.STEPS[step]) : null };
  },

  // Haftada bir boş gün seriyi bozmaz.
  streak(log, k) {
    let n = 0, miss = -99;
    for (let i = 0; i < 400; i++) {
      const d = log[L.add(k, -i)];
      if (d && d.n) n++;
      else if (i > 0) { if (i - miss < 7) break; miss = i; }
    }
    return n;
  },
};
if (typeof module !== 'undefined') module.exports = L;
