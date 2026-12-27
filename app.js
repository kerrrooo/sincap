'use strict';
const $ = s => document.querySelector(s), KEY = 'sincap', MODELS = ['gemini-3.8-flash', 'gemini-3.5-flash-lite'], NEW_PER_DAY = 5;
const E = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const today = () => L.key(new Date());
const FIRST = PROGRAM[0][0];

/* ---------- Kayıt ---------- */
let S = { done: {}, cards: {}, words: [], mistakes: [], log: {}, again: [], chat: [], day: null, total: 0, exam: '', key: '' };
try {
  const raw = localStorage.getItem(KEY);
  if (raw) try { S = { ...S, ...JSON.parse(raw) }; } catch { localStorage.setItem(KEY + '-bozuk', raw); }
} catch { setTimeout(() => tip('Kayıt açılamadı. Gizli sekme kullanma.')); }
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { tip('Kaydedilemedi. Telefonda yer kalmamış olabilir.'); }
}
navigator.storage?.persist?.();

const photos = {
  db: () => new Promise((ok, no) => { const r = indexedDB.open('sincap-foto', 1); r.onupgradeneeded = () => r.result.createObjectStore('f'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }),
  async run(mode, f) { const db = await this.db(); return new Promise((ok, no) => { const t = db.transaction('f', mode), r = f(t.objectStore('f')); t.oncomplete = () => { db.close(); ok(r.result); }; t.onerror = t.onabort = () => no(t.error); }); },
  put(id, b) { return this.run('readwrite', s => s.put(b, id)); }, get(id) { return this.run('readonly', s => s.get(id)); }, del(id) { return this.run('readwrite', s => s.delete(id)); },
};
async function shrink(file) {
  const url = URL.createObjectURL(file);
  try {
    const im = new Image(); im.src = url; await im.decode();
    const k = Math.min(1, 1400 / Math.max(im.width, im.height)), c = document.createElement('canvas');
    c.width = im.width * k; c.height = im.height * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
    return await new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('foto')), 'image/jpeg', .8));
  } finally { URL.revokeObjectURL(url); }
}

/* ---------- Küçük parçalar ---------- */
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]}</svg>`;
const btn = (en, tr, act, cls = '', arg = '') => `<button class="${cls}" data-a="${act}" data-v="${E(arg)}">${en}${tr ? `<small lang="tr">${tr}</small>` : ''}</button>`;
const icon = (n, label, tr, act, cls = '', arg = '') => `<button class="ic ${cls}" aria-label="${label}" data-tr="${tr}" data-a="${act}" data-v="${E(arg)}">${ic(n)}</button>`;
const title = (en, tr, tag = 'h1') => `<${tag}>${E(en)}${tr ? `<small lang="tr">${E(tr)}</small>` : ''}</${tag}>`;
const row = (i, a, b, href) => `<${href ? `a href="${E(href)}" target="_blank" rel="noopener"` : 'div'} class="row"><i>${ic(i)}</i><span><b>${E(a)}</b><span>${E(b)}</span></span></${href ? 'a' : 'div'}>`;
const back = (en, tr, to) => `<div class="row">${icon('geri', 'Back', 'Geri', 'go', 'soft', to)}${title(en, tr)}</div>`;
const tr = s => `<p class="mut" lang="tr">${s}</p>`;
function squirrel(w) { return `<svg class="sq" style="width:${w}px" viewBox="0 0 200 195" role="img" aria-label="Squirrel">${SQUIRREL}</svg>`; }
function scene(inner, big) {
  const size = Math.min(6, Math.floor(S.total / 25)), n = Math.min(7, weekLog().n);
  const nuts = Array.from({ length: n }, (_, i) => `<g transform="translate(${18 + i * 26} 18) scale(.75)">${ACORN}</g>`).join('');
  return `<div class="scene${big ? ' tall' : ''}"><span class="sun"></span><svg viewBox="0 0 390 170" preserveAspectRatio="none" style="height:170px" aria-hidden="true"><path d="M0 108Q100 52 220 104T390 86V170H0Z" fill="var(--hill)"/><path d="M0 146Q130 106 260 136T390 124V170H0Z" fill="var(--hill2)"/></svg><svg class="nuts" viewBox="0 0 200 40" aria-hidden="true">${nuts}</svg>${squirrel((big ? 170 : 104) + size * 8)}<div>${inner}</div></div>`;
}
let tipT;
function tip(s) { const t = $('#tip'); t.textContent = s; t.style.display = 'block'; clearTimeout(tipT); tipT = setTimeout(() => t.style.display = 'none', 3200); }
function say(text, lang = 'en-US') {
  if (!window.speechSynthesis) return tip('Bu telefonda sesli okuma yok.');
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text.replace(/[*_#]/g, '')); u.lang = lang; u.rate = .9; speechSynthesis.speak(u);
}

/* ---------- Gün ---------- */
const NAMES = { Biyoloji: 'Biology', Kimya: 'Chemistry', Fizik: 'Physics', Matematik: 'Maths' };
const BOOKS = { Bio: ['Biology 2e', n => `https://openstax.org/books/biology-2e/pages/${n}-introduction`], Chem: ['Chemistry 2e', n => `https://openstax.org/books/chemistry-2e/pages/${n}-introduction`], CP: ['College Physics 2e', () => 'https://openstax.org/details/books/college-physics-2e'] };
const terms = () => TERMS.concat(S.words);
const preview = () => today() < FIRST;
function day() {
  const k = today();
  if (!S.day || S.day.k !== k) {
    S.day = { k, tasks: preview() ? L.plan(PROGRAM, {}, FIRST) : L.plan(PROGRAM, S.done, k), at: 0 };
    save();
  }
  return S.day;
}
function weekLog() { let n = 0, w = 0; for (let i = 0; i < 7; i++) { const d = S.log[L.add(today(), -i)]; n += d?.n || 0; w += d?.w || 0; } return { n, w }; }
function logDay(f, n) { if (preview()) return; const d = S.log[today()] ??= { n: 0, w: 0 }; d[f] = Math.max(0, d[f] + n); }
const curBlock = () => { const t = day().tasks.find((t, i) => t.i !== undefined && i >= S.day.at) || day().tasks.find(t => t.i !== undefined); return t && PROGRAM[t.i]; };
const topicNow = () => curBlock()?.[2] || '';
const dueMistakes = () => S.mistakes.filter(m => m.due && m.due <= today());
const newLeft = () => preview() ? NEW_PER_DAY : L.dow(today()) < 5 ? NEW_PER_DAY - (S.log[today()]?.w || 0) : 0;
const queue = () => L.session(terms(), S.cards, today(), newLeft());

function info(t) {
  const r = t.i !== undefined && PROGRAM[t.i], n = t.t === 'cards' && queue().length;
  switch (t.t) {
    case 'cards': return { en: 'Word cards', tr: 'Terim kartları', min: 10, ico: 'kart', rows: [row('kart', n ? `${n} cards today` : 'No cards today', n ? 'Tekrarlar ve yeni terimler' : 'Bugün bekleyen kart yok')], act: n ? btn('Open cards', 'Kartları aç', 'cards', 'soft') : '' };
    case 'block': {
      const rows = [...new Map(r[4].flatMap(w => VIDEOS[w]).map(v => [v[0], v])).values()].map(([id, name, by, len]) => row('oynat', 'Watch: ' + name, `${by}, ${len}. Altyazıyı aç`, 'https://www.youtube.com/watch?v=' + id));
      if (r[4].length) rows.push(row('kalem', 'Write 5 lines', 'Bakmadan, kendi cümlelerinle'));
      if (r[5]) { const [b, link] = BOOKS[r[5].split(' ')[0]]; rows.push(row('kitap', `Read: ${b}, ${r[5].replace(/^\w+ /, '').replace(' (göz at)', '')}`, 'Yalnızca takıldığın yeri oku', link(r[5].match(/\d+/)[0]))); }
      if (r[6]) rows.push(row('kalem', 'Solve: ' + r[6].replace('soru', 'questions'), 'Bu konudan'));
      return { en: r[2], tr: r[3], sub: NAMES[r[1]], min: 45, ico: 'kitap', rows, act: '' };
    }
    case 'questions': {
      const from = t.from.map(i => PROGRAM[i]);
      const src = from.length ? from.map(p => `${NAMES[p[1]]}: ${p[5] ? 'kitapta bölüm ' + p[5].match(/\d+/)[0] + ' sonu' : 'Khan Academy'}`).join(' · ') : 'Bölüm sonu soruları, Khan Academy, eski yanlışların';
      return { en: `Solve ${t.n} questions`, tr: `${t.n} soru çöz`, min: 30, ico: 'kalem', rows: [row('kalem', from.length ? 'Today’s two topics' : 'Mixed topics', src), ...(t.timed ? [row('kalem', 'Use a timer: 30 minutes', 'Süre tut')] : [])], act: '' };
    }
    case 'mistakes': { const d = dueMistakes().length; return { en: 'Save your mistakes', tr: 'Yanlışlarını kaydet', min: 10, ico: 'yanlis', rows: [row('yanlis', d ? `${d} to try again` : 'Nothing to repeat', d ? 'Tekrar zamanı gelen yanlışlar' : 'Bugünkü yanlışlarını ekle')], act: btn('Open mistakes', 'Yanlışlarımı aç', 'go', 'soft', 'mistakes') }; }
    case 'exam': return { en: r[2], tr: r[3], min: 160, ico: 'kalem', rows: [row('kalem', '60 questions, 100 minutes', 'Telefon başka odada'), row('yanlis', 'Score = right × 1.5 − wrong × 0.4', '2026 puanlaması, boş 0')], act: '' };
    case 'test': return { en: 'Mini test', tr: `${t.n} soruluk test`, min: +t.n > 30 ? 60 : +t.n > 20 ? 40 : 30, ico: 'kalem', rows: [row('kalem', `${t.n} questions, timed`, 'Bölüm sonu soruları, Khan Academy, eski yanlışların')], act: '' };
    case 'weak': { const w = S.again[0]; return { en: w ? 'Again: ' + w : 'Your weakest topic', tr: w ? 'Anlamadığın konuya dön' : 'En zayıf konunu tekrar et', min: 45, ico: 'kitap', rows: [], act: '' }; }
    case 'week': return { en: 'Your week', tr: 'Haftalık özet', min: 5, ico: 'bugun', rows: [], act: btn('See my week', 'Haftama bak', 'go', 'soft', 'week') };
    case 'short': return { en: 'Short day', tr: 'Kısa gün', min: 12, ico: 'kart', rows: [row('kart', '6 word cards', 'Yaklaşık 5 dakika'), row('kalem', '3 easy questions', 'Yaklaşık 7 dakika')], act: btn('Open cards', 'Kartları aç', 'cards', 'soft') };
  }
}

/* ---------- Ekranlar ---------- */
let scr = 'today', ses = null, form = null, trying = null, filter = '', busy = false, urls = [];
const TABS = { today: 'today', finished: 'today', short: 'today', week: 'today', cards: 'cards', word: 'cards', mistakes: 'mistakes', add: 'mistakes', try: 'mistakes', chat: 'chat', settings: 'chat' };

const V = {
  today() {
    const d = day(), t = d.tasks[d.at], s = L.streak(S.log, today());
    const w = Math.max(0, Math.ceil(L.diff(today(), S.exam || '2027-09-28') / 7));
    let h = scene(`<h1>${t ? 'Hi!' : 'All done!'}</h1><small>${t ? (s ? `${s} day${s > 1 ? 's' : ''} in a row` : 'Let’s start') : 'Bugünlük bitti'}</small>`);
    h += `<div class="col">`;
    if (preview()) h += `<p class="leaf" lang="tr">Program 4 Ocak'ta başlıyor. Bu, ilk günün denemesi. İşler ve kart cevapları kayda geçmez.</p>`;
    h += `<div class="sp mut b" style="font-size:14px"><span>${t ? `Task ${d.at + 1} of ${d.tasks.length}` : 'See you tomorrow'}</span><span data-tr="${S.exam ? 'Sınava kalan süre' : '2027 tarihi belli değil, 2026’ya göre tahmin'}">${S.exam ? '' : 'About '}${w} weeks to IMAT</span></div>`;
    if (!t) return h + `<div class="card">${title('Rest now', 'Dinlen, yarın devam', 'h2')}<p class="mut">${S.total} acorns so far</p></div>${btn('Undo last task', 'Son işi geri al', 'undo', 'line')}</div>`;
    const x = info(t);
    h += `<div class="card">${x.sub ? `<span class="mut b" style="font-size:14px">${x.sub}</span>` : ''}${title(x.en, x.tr, 'h2')}<p class="mut" style="font-size:14px">About ${x.min} minutes</p>${x.rows.join('')}${x.act}${btn('Done', 'Bitti', 'done')}</div>`;
    h += `<div class="g2">${t.t === 'block' ? btn('I don’t get it', 'Anlamadım', 'lost', 'soft') : btn('Ask', 'Sincaba sor', 'go', 'soft', 'chat')}${t.t === 'short' ? btn('Full day', 'Tam güne dön', 'full', 'soft') : btn('Short on time', 'Az vaktim var', 'go', 'soft', 'short')}</div>`;
    return h + (d.at ? btn('Undo last task', 'Son işi geri al', 'undo', 'line') : '') + '</div>';
  },
  finished() {
    const d = day(), t = d.tasks[d.at], x = t && info(t);
    return scene('', true) + `<div class="col">${title('One more acorn!', 'Bir palamut daha!')}${t ? `<div class="card"><span class="mut b" style="font-size:14px">Next task</span>${row(x.ico, x.en, `${x.tr}, yaklaşık ${x.min} dakika`)}</div>${btn('Start next task', 'Sıradaki işe geç', 'go', '', 'today')}${tr('Mola vereceksen uygulamayı kapatabilirsin. Kaldığın yer kayıtlı.')}` : `${tr('Bugünün bütün işleri bitti.')}${btn('Finish', 'Günü kapat', 'go', '', 'today')}`}</div>`;
  },
  short: () => scene('') + `<div class="col">${title('Let’s keep it short', 'Bugün kısa tutalım')}${tr('Kalan işler yerine tek kısa iş. Yapmadığın konular sonraki günlere kayar.')}<div class="card">${info({ t: 'short' }).rows.join('')}</div>${btn('Start', 'Başla', 'short')}${btn('Go back', 'Geri dön', 'go', 'line', 'today')}</div>`,
  week() {
    const w = weekLog(), c = {}; S.mistakes.filter(m => m.date > L.add(today(), -7)).forEach(m => c[m.topic || NAMES[m.s]] = (c[m.topic || NAMES[m.s]] || 0) + 1);
    const top = Object.entries(c).sort((a, b) => b[1] - a[1])[0], next = L.pending(PROGRAM, S.done, true)[0];
    return scene(title(w.n ? 'You had a good week' : 'New week, new start', w.n ? 'Bu hafta güzel geçti' : 'Yeni hafta, yeni başlangıç')) + `<div class="col"><div class="g2"><div class="big"><b>${w.n}</b>tasks done</div><div class="big"><b>${w.w}</b>new words</div></div><div class="card">${top ? row('yanlis', 'Most mistakes: ' + top[0], `Bu hafta ${top[1]} yanlış`) : row('yanlis', 'No mistakes saved', 'Bu hafta yanlış eklemedin')}${next !== undefined ? row('kitap', 'Next: ' + PROGRAM[next][2], PROGRAM[next][3]) : ''}${S.again.length ? row('kitap', 'Look again: ' + S.again.join(', '), 'Anlamadım dediğin konular') : ''}</div>${btn('Go back', 'Geri dön', 'go', '', 'today')}</div>`;
  },
  cards() {
    if (!ses) ses = { q: queue(), n: 0, open: false };
    const head = `<div class="sp">${title('Cards', 'Kartlar')}${icon('arti', 'Catch a word', 'Kelime yakala', 'go', '', 'word')}</div>`;
    const t = terms().find(t => t.en === ses.q[0]);
    if (!t) return `<div class="col top">${head}<div class="card" style="align-items:center;text-align:center">${squirrel(150)}${title(ses.n ? 'Cards finished' : 'No cards now', ses.n ? 'Bugünün kartları bitti' : 'Şu an bekleyen kart yok', 'h2')}</div>${btn('Back to today', 'Bugüne dön', 'go', '', 'today')}</div>`;
    const iv = S.cards[t.en]?.iv || 0, when = g => { const n = L.nextInterval(iv, g); return n ? n === 1 ? 'tomorrow' : `in ${n} days` : 'today'; };
    const sub = { B: 'Biology', K: 'Chemistry', F: 'Physics' }[t.s] || 'My word', snd = icon('ses', 'Listen', 'Dinle', 'say', 'soft', t.en);
    const ex = t.ex ? `<p class="leaf">${E(t.ex)}</p>` : '';
    return `<div class="col top">${head}<p class="mut b" style="font-size:15px">${ses.q.length} card${ses.q.length > 1 ? 's' : ''} left</p>` + (ses.open
      ? `<div class="card" style="min-height:400px;justify-content:center;gap:18px"><div class="sp"><div><div class="mut b" style="font-size:19px">${E(t.en)}</div><div lang="tr" style="font-size:32px;line-height:1.15;font-weight:900">${E(t.tr)}</div></div>${snd}</div>${t.say ? `<p class="mut b" lang="tr" style="font-size:15px">Okunuşu: ${E(t.say)}</p>` : ''}${t.note ? `<p lang="tr" style="font-size:18px">${E(t.note)}</p>` : ''}${ex}</div><div class="g3">${btn('Forgot', 'Bilemedim', 'grade', 'soft', 0)}${btn('Hard', 'Zor', 'grade', '', 1)}${btn('Got it', 'Bildim', 'grade', 'good', 2)}</div><p class="mut" style="font-size:14px;text-align:center">Hard: ${when(1)} · Got it: ${when(2)}</p>`
      : `<div class="card" style="min-height:400px;align-items:center;justify-content:center;gap:18px"><span class="leaf tag">${sub}</span><div class="word">${E(t.en)}</div>${snd}${t.def ? `<p style="font-size:18px;text-align:center">${E(t.def)}</p>` : ''}${ex}</div>${btn('Türkçesini göster', '', 'flip')}`) + '</div>';
  },
  word() {
    form ??= {};
    const f = (n, l, ph = '') => `<label>${l}<input name="${n}" value="${E(form[n])}" placeholder="${ph}" autocomplete="off" autocapitalize="off"></label>`;
    return `<div class="col top">${back('Catch a word', 'Kelime yakala', 'cards')}${f('en', 'A word you heard or read', 'diffusion')}${btn(busy ? 'Wait…' : 'Ask the squirrel to fill it in', 'Kartı sincap hazırlasın', 'fill', 'soft')}${f('tr', 'Türkçesi')}${f('def', 'Easy English meaning')}${f('ex', 'Example sentence')}${f('note', 'Türkçe açıklama')}${btn('Add to my cards', 'Kartlarıma ekle', 'addword')}${tr('Kelime ve Türkçesi yeter. Kalanı boş bırakabilirsin.')}</div>`;
  },
  mistakes() {
    const due = dueMistakes(), list = S.mistakes.filter(m => !filter || m.s === filter);
    const when = m => !m.due ? 'finished' : m.due <= today() ? 'today' : `in ${L.diff(today(), m.due)} days`;
    return `<div class="col top"><div class="sp">${title('My mistakes', 'Yanlışlarım')}${icon('arti', 'Add a mistake', 'Yanlış ekle', 'newmistake')}</div>${due.length ? `<div class="leaf" style="display:flex;flex-direction:column;gap:12px"><b style="font-size:20px">${due.length} to try again today</b>${btn('Try again', 'Tekrar çöz', 'try')}</div>` : ''}<div class="chips">${[['', 'All'], ...Object.entries(NAMES), ['Mantık', 'Logic']].map(([k, n]) => `<button class="sm soft" aria-pressed="${filter === k}" data-a="filter" data-v="${k}">${n}</button>`).join('')}</div>` + (list.length ? list.slice().reverse().map(m => `<div class="card" style="padding:16px 18px;gap:5px"><div class="sp b" style="font-size:14px"><span>${NAMES[m.s] || 'Logic'}</span><span class="mut">${when(m)}</span></div><b style="font-size:20px;line-height:1.2">${E(m.topic || m.why)}</b><p class="mut" style="font-size:15px">${E(m.note || m.why)}</p><div class="acts">${btn('Open', '', 'open', 'sm soft', m.id)}${btn('Delete', '', 'del', 'sm line', m.id)}</div></div>`).join('') : `<div class="card">${title('Nothing here yet', 'Henüz yanlış yok', 'h2')}${tr('Yanlış yaptığın soruyu + ile ekle. 3, 10 ve 30 gün sonra tekrar sorarım.')}</div>`) + '</div>';
  },
  add() {
    const chips = (n, l) => `<div class="chips">${l.map(([v, t, trk]) => `<button class="sm soft" aria-pressed="${form[n] === v}" data-tr="${trk}" data-a="pick" data-n="${n}" data-v="${E(v)}">${t}</button>`).join('')}</div>`;
    return `<div class="col top">${back('Add a mistake', 'Yanlış ekle', 'mistakes')}<label class="photo">${form.url ? `<img src="${form.url}" alt="Question photo">` : `${ic('foto')}Take a photo of the question<small lang="tr">Sorunun fotoğrafını çek</small>`}<input type="file" accept="image/*" id="photo"></label><b>Subject</b>${chips('s', [...Object.entries(NAMES).map(([k, n]) => [k, n, k]), ['Mantık', 'Logic', 'Mantık']])}<label>Topic<input name="topic" value="${E(form.topic)}" autocomplete="off"></label><b>What went wrong?</b>${chips('why', [['Konuyu bilmiyordum', 'Didn’t know the topic', 'Konuyu bilmiyordum'], ['İngilizcesini anlamadım', 'Didn’t understand the English', 'İngilizcesini anlamadım'], ['Dikkatsizlik', 'Careless', 'Dikkatsizlik'], ['Karıştırdım', 'Mixed things up', 'Karıştırdım']])}<label>Short note (istersen Türkçe)<textarea name="note" rows="2" placeholder="What is the right answer?">${E(form.note)}</textarea></label>${btn('Save', 'Kaydet', 'savemistake')}</div>`;
  },
  try() {
    const m = S.mistakes.find(m => m.id === trying.id);
    return `<div class="col top">${back('Try again', 'Tekrar çöz', 'mistakes')}<div class="card"><span class="mut b">${NAMES[m.s] || 'Logic'}</span>${title(m.topic || 'Question', '', 'h2')}<div id="pic"></div>${trying.open ? `<p class="leaf" lang="tr">${E(m.note || 'Not yazmamışsın.')}</p><p class="mut">${E(m.why)}</p>` : tr('Önce soruyu kendin çöz.')}</div>${trying.open ? (m.due && m.due <= today() ? `<div class="g2">${btn('Wrong again', 'Yine yanlış', 'result', 'soft', 0)}${btn('I got it', 'Doğru yaptım', 'result', 'good', 1)}</div>` : '') : btn('Show my note', 'Notumu göster', 'opennote')}${S.key ? btn('Ask the squirrel', 'Sincaba sor', 'askmistake', 'soft') : ''}</div>`;
  },
  chat() {
    const head = `<div class="top sp" style="background:var(--sky);padding-left:20px;padding-right:20px;padding-bottom:12px"><div class="row">${squirrel(80)}<div><h1 style="font-size:26px">Ask the squirrel</h1><small>${E(topicNow() && 'Topic: ' + topicNow())}</small></div></div><button class="sm soft" data-a="go" data-v="settings" data-tr="Ayarlar">Settings</button></div>`;
    if (!S.key) return head + `<div class="col">${title('Wake up the squirrel', 'Sincabı uyandır', 'h2')}${tr('Sincabın konuşması için ücretsiz bir Gemini anahtarı gerekiyor. Uygulamanın kalanı anahtarsız çalışır.')}${btn('Add the key', 'Anahtarı ekle', 'go', '', 'settings')}</div>`;
    const fmt = t => E(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/^\* /gm, '• ').replace(/\*([^*\n]+)\*/g, '<i>$1</i>');
    return head + `<div class="chat">${S.chat.length ? '' : `<div class="he">Hi! Ask me anything about your topic. Write in English or Turkish.</div>`}${S.chat.map((m, i) => m.r === 'user' ? `<div class="me">${E(m.t)}</div>` : `<div class="he">${fmt(m.t)}<div class="acts">${btn('Türkçe anlat', '', 'turkish', 'sm soft', i)}${btn('Listen', '', 'listen', 'sm soft', i)}</div></div>`).join('')}${busy ? '<div class="he">Thinking…</div>' : ''}${S.chat.length ? btn('Clear chat', '', 'clear', 'sm line') : ''}</div><form class="ask"><input id="q" aria-label="Your question" placeholder="English or Türkçe" autocomplete="off"><button class="ic" style="height:54px" aria-label="Send"${busy ? ' disabled' : ''}>${ic('ok')}</button></form>`;
  },
  settings: () => `<div class="col top">${back('Settings', 'Ayarlar', 'chat')}<div class="card">${title('Squirrel key', 'Sincap anahtarı', 'h2')}<ol lang="tr"><li><a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">aistudio.google.com/apikey</a> sayfasını aç, Google hesabınla gir.</li><li>"Create API key" de. Kart bilgisi ekleme, ücretsiz kalsın.</li><li>Anahtarı kopyalayıp buraya yapıştır.</li></ol><label>Key<input id="key" type="password" autocomplete="off" placeholder="${S.key ? 'Kayıtlı' : ''}"></label>${btn('Save key', 'Anahtarı kaydet', 'savekey')}${S.key ? btn('Remove key', 'Anahtarı sil', 'delkey', 'line') : ''}${tr('Google en az 18 yaş istiyor. Anahtar yalnızca bu telefonda durur. Ücretsiz sürümde yazdıkların Google tarafından kullanılabilir, özel bilgi yazma. Sincap yanılabilir, önemli bilgiyi kitaptan kontrol et.')}</div><div class="card">${title('Exam date', 'Sınav tarihi', 'h2')}<label>Tarih açıklanınca gir<input id="exam" type="date" value="${E(S.exam)}"></label></div><div class="card">${title('Evening reminder', 'Akşam hatırlatması', 'h2')}${tr('iPhone’da Anımsatıcılar’ı aç, "IMAT çalış" yaz, saatini seç ve her gün tekrarlat.')}</div></div>`,
};

function show(s, keep) {
  if (s) scr = s;
  urls.forEach(u => URL.revokeObjectURL(u)); urls = [];
  $('#app').innerHTML = V[scr]();
  $('#tabs').innerHTML = [['today', 'bugun', 'Today', 'Bugün'], ['cards', 'kart', 'Cards', 'Kartlar'], ['mistakes', 'yanlis', 'Mistakes', 'Yanlışlarım'], ['chat', 'sincap', 'Squirrel', 'Sincap']].map(([k, i, n, t]) => `<button data-a="tab" data-v="${k}" data-tr="${t}"${TABS[scr] === k ? ' aria-current="page"' : ''}>${ic(i)}${n}</button>`).join('');
  if (scr === 'chat') scrollTo(0, document.body.scrollHeight); else if (!keep) scrollTo(0, 0);
  if (scr === 'try') photos.get(trying.id).then(b => { if (b && $('#pic')) { const u = URL.createObjectURL(b); urls.push(u); $('#pic').innerHTML = `<img src="${u}" alt="Question photo">`; } }).catch(() => tip('Fotoğraf açılamadı.'));
}
function clearForm() { if (form?.url) URL.revokeObjectURL(form.url); form = null; }

/* ---------- Sincap ---------- */
const RULES = () => `You are a friendly squirrel tutor in a study app for the IMAT (Italian medical school entrance exam in English). The student is Turkish, English level A2+/B1, weak in biology and chemistry. Today's topic: ${topicNow() || 'none'}.
- Use short, easy English sentences. For a hard idea, explain it in Turkish first and then give the key words in English.
- If the student writes in English with a mistake, start with "**Small fix:**" and the correct sentence. Skip it if there is no mistake.
- Concept question: explain directly with one everyday example.
- Exam or exercise question: give only a hint first. Give the full answer when the student asks for it or tries.
- Never translate sentence by sentence and never mix two languages in one paragraph.
- Plain, calm voice. No greeting, no praise, no emoji, no talk about the exam.
- Under 120 words. Plain text, only **bold** allowed, no single asterisks, tables or headings.
- If you are not sure, say so and tell the student to check the OpenStax book.`;
let liteUntil = 0; // Ana model yoğunsa 10 dakika doğrudan yedeğe sor
async function gemini(contents, system, json, n = Date.now() < liteUntil ? 1 : 0) {
  const backup = () => { liteUntil = Date.now() + 6e5; return gemini(contents, system, json, 1); };
  let r;
  try {
    r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODELS[n]}:generateContent`, {
      method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': S.key }, signal: AbortSignal.timeout(n ? 30000 : 15000),
      body: JSON.stringify({ contents, systemInstruction: { parts: [{ text: system }] }, ...(json && { generationConfig: { responseMimeType: 'application/json' } }) }),
    });
  } catch (e) {
    if (e.name === 'TimeoutError') { if (!n) return backup(); throw new Error('Sincap çok yavaş, cevap gelmedi. Biraz sonra dene.'); }
    throw new Error('Sincaba ulaşılamadı. İnterneti kontrol et.');
  }
  // Model yoğun, dolu ya da kaldırılmışsa yedek modele geç
  if (!n && (r.status === 429 || r.status === 404 || r.status >= 500)) return backup();
  if (r.status === 429) throw new Error('Ücretsiz sınır doldu. Biraz sonra ya da yarın dene.');
  if ([400, 401, 403].includes(r.status)) throw new Error('Anahtar kabul edilmedi. Ayarlar’dan kontrol et.');
  if (!r.ok) throw new Error(`Sincap şu an cevap veremiyor (${r.status}). Biraz sonra dene.`);
  const d = await r.json().catch(() => ({})), t = (d.candidates?.[0]?.content?.parts || []).filter(p => !p.thought).map(p => p.text || '').join('').trim();
  if (!t) throw new Error('Sincap boş cevap verdi. Soruyu başka türlü yaz.');
  return t;
}
async function ask(text) {
  text = text.trim(); if (!text || busy) return;
  if (!S.key) return show('chat');
  S.chat.push({ r: 'user', t: text }); S.chat = S.chat.slice(-30); busy = true; save(); show('chat');
  let err;
  try {
    let h = S.chat.slice(-12); while (h[0].r !== 'user') h = h.slice(1);
    const t = await gemini(h.map(m => ({ role: m.r, parts: [{ text: m.t }] })), RULES());
    S.chat.push({ r: 'model', t });
  } catch (e) { err = e.message; S.chat.pop(); }
  busy = false; save();
  if (scr === 'chat') { show(); if (err) $('#q').value = text; }
  if (err) tip(err);
}

/* ---------- Düğmeler ---------- */
const A = {
  tab(v) { ses = null; A.go(v); },
  go(v) { if (v !== 'cards') ses = null; clearForm(); show(v); },
  cards() { ses = null; show('cards'); },
  done() {
    const d = day(), t = d.tasks[d.at]; if (!t) return;
    if (!preview()) {
      if (t.t === 'block') S.done[t.i] = 1;
      if (t.t === 'weak' && S.again.length) t.was = S.again.shift();
      logDay('n', 1); S.total++;
    }
    d.at++; save(); show('finished');
  },
  undo() {
    const d = day(); if (!d.at) return;
    const t = d.tasks[--d.at];
    if (!preview()) { if (t.t === 'block') delete S.done[t.i]; if (t.was) { S.again.unshift(t.was); delete t.was; } logDay('n', -1); S.total--; }
    save(); show('today');
  },
  short() { const d = day(); d.full = d.tasks; d.tasks = d.tasks.slice(0, d.at).concat({ t: 'short' }); save(); show('today'); },
  full() { const d = day(); d.tasks = d.full; save(); show('today'); },
  lost() {
    const t = topicNow(); if (!S.again.includes(t)) S.again.push(t); save();
    if (!S.key) { tip('Konu tekrar listene girdi. Sincap için anahtar gerekiyor.'); return show('chat'); }
    ask(`"${t}" konusunu anlamadım. Bana çok basit Türkçeyle, günlük hayattan bir örnekle anlat. Sonra önemli 3 İngilizce terimi yaz.`);
  },
  flip() { ses.open = true; show(); },
  say: v => say(v),
  grade(v) {
    const en = ses.q.shift(), g = +v, c = S.cards[en], iv = L.nextInterval(c?.iv || 0, g);
    if (!preview()) { if (!c) logDay('w', 1); S.cards[en] = { iv, due: L.add(today(), iv) }; }
    if (!g) ses.q.push(en);
    ses.n++; ses.open = false; save(); show();
  },
  async fill() {
    const en = (form.en || '').trim(); if (!en) return tip('Önce kelimeyi yaz.'); if (busy) return;
    if (!S.key) return tip('Bunun için Sincap anahtarı gerekiyor. Alanları kendin de doldurabilirsin.');
    busy = true; show('word', 1);
    const f = form;
    try {
      const o = JSON.parse(await gemini([{ role: 'user', parts: [{ text: JSON.stringify(en) }] }], 'The user gives an English word a Turkish A2-B1 student met while studying science. Fix its spelling. Return one JSON object with string fields: en (dictionary form), tr (Turkish meaning), def (very easy English meaning), ex (short easy example sentence), note (one short explanation written in Turkish).', true));
      for (const k of ['en', 'tr', 'def', 'ex', 'note']) if (typeof o[k] === 'string') f[k] = o[k].slice(0, 300);
    } catch (e) { tip(e instanceof SyntaxError ? 'Sincap kartı hazırlayamadı. Bir daha dene.' : e.message); }
    busy = false; if (scr === 'word') show('word', 1);
  },
  addword() {
    const w = { s: 'W' }; for (const k of ['en', 'tr', 'def', 'ex', 'note']) w[k] = (form[k] || '').trim();
    if (!w.en || !w.tr) return tip('Kelimeyi ve Türkçesini yaz.');
    if (terms().some(t => t.en.toLowerCase() === w.en.toLowerCase())) return tip('Bu kelime kartlarında zaten var.');
    S.words.push(w); S.cards[w.en] = { iv: 0, due: today() }; save(); clearForm(); ses = null; show('cards'); tip('Kartlarına eklendi.');
  },
  filter(v) { filter = v; show(null, 1); },
  newmistake() { const b = curBlock(); clearForm(); form = { s: b?.[1] || 'Biyoloji', why: 'Konuyu bilmiyordum', topic: b?.[2] || '' }; show('add'); },
  pick(v, el) { form[el.dataset.n] = v; show(null, 1); },
  async savemistake() {
    if (busy) return;
    if (!form.photo && !form.note?.trim() && !form.topic?.trim()) return tip('Fotoğraf, konu ya da not ekle.');
    const m = { id: Date.now(), date: today(), s: form.s, why: form.why, topic: (form.topic || '').trim(), note: (form.note || '').trim(), step: 0, due: L.add(today(), 3) };
    if (form.photo) { busy = true; try { await photos.put(m.id, form.photo); } catch { return tip('Fotoğraf kaydedilemedi. Bir daha dene.'); } finally { busy = false; } }
    S.mistakes.push(m); save(); clearForm(); show('mistakes'); tip('3 gün sonra tekrar sorarım.');
  },
  try() { trying = { id: dueMistakes()[0].id }; show('try'); },
  open(v) { trying = { id: +v }; show('try'); },
  opennote() { trying.open = true; show(); },
  result(v) {
    const i = S.mistakes.findIndex(m => m.id === trying.id); S.mistakes[i] = L.gradeMistake(S.mistakes[i], today(), v === '1'); save();
    if (dueMistakes().length) A.try(); else show('mistakes');
  },
  del(v) {
    if (!confirm('Bu yanlış ve fotoğrafı kalıcı olarak silinsin mi?')) return;
    S.mistakes = S.mistakes.filter(m => m.id !== +v); save(); photos.del(+v).catch(() => {}); show(null, 1);
  },
  askmistake() { const m = S.mistakes.find(m => m.id === trying.id); ask(`I got a question wrong. Topic: ${m.topic || NAMES[m.s] || 'Logic'}. My note: ${m.note || m.why}. Help me understand it.`); },
  turkish(v) { return ask(`Bunu basit Türkçeyle anlat: "${S.chat[v].t.slice(0, 600)}"`); },
  listen(v) { const t = S.chat[v].t; say(t, /[ğışİ]/.test(t) ? 'tr-TR' : 'en-US'); },
  clear() { if (busy) return; S.chat = []; save(); show(); },
  savekey() { const k = $('#key').value.trim(); if (!k) return tip('Anahtarı yapıştır.'); S.key = k; save(); show('chat'); },
  delkey() { S.key = ''; save(); show(null, 1); },
};
let held = false, holdT;
addEventListener('click', e => {
  const b = e.target.closest('[data-a]');
  if (held) { held = false; return e.preventDefault(); }
  if (b) A[b.dataset.a](b.dataset.v, b);
});
// Basılı tutunca Türkçesi
addEventListener('pointerdown', e => {
  held = false; clearTimeout(holdT);
  const b = e.target.closest('[data-tr]'); if (b) holdT = setTimeout(() => { held = !!b.dataset.a; tip(b.dataset.tr); }, 500);
});
for (const n of ['pointerup', 'pointercancel', 'pointermove']) addEventListener(n, e => { if (n !== 'pointermove' || Math.abs(e.movementX) + Math.abs(e.movementY) > 4) clearTimeout(holdT); });
addEventListener('contextmenu', e => { if (e.target.closest('[data-tr]')) e.preventDefault(); });
addEventListener('input', e => { if (form && e.target.name) form[e.target.name] = e.target.value; });
addEventListener('change', async e => {
  if (e.target.id === 'exam') { S.exam = e.target.value; save(); tip('Kaydedildi.'); }
  if (e.target.id === 'photo' && e.target.files[0]) {
    const f = form;
    try { f.photo = await shrink(e.target.files[0]); if (f.url) URL.revokeObjectURL(f.url); f.url = URL.createObjectURL(f.photo); if (form === f) show(null, 1); } catch { tip('Bu fotoğraf açılamadı.'); }
  }
});
addEventListener('submit', e => { e.preventDefault(); ask($('#q').value); });
// Uygulama açık kalıp gün değişirse yenile
let seen = today();
document.addEventListener('visibilitychange', () => { if (!document.hidden && seen !== today()) { seen = today(); ses = null; if (!form && !busy) show('today'); } });

show('today');
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
