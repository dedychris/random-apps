/* Balik ke Dota: router, map interaktif, hero, item. Teks panduan ada di content.js, data hasil build di data/. */
(function () {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const C = window.C, HEROES = window.HEROES, ITEMS = window.ITEMS, WARDS = window.WARDS, M = window.MAP, V = window.Vision;
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const IT = Object.fromEntries(ITEMS.map(i => [i.k, i])), HB = Object.fromEntries(HEROES.map(h => [h.k, h]));
const fmt = n => Number(n).toLocaleString('id-ID'), dec = n => String(n).replace('.', ',');
const view = $('#view');
const POS = { 1: 'Carry', 2: 'Mid', 3: 'Offlane', 4: 'Support 4', 5: 'Support 5' };
const ATTR = { str: 'Strength', agi: 'Agility', int: 'Intelligence', all: 'Universal' };
const LV = { baru: 'Hero baru', rework: 'Skill banyak diganti', beda: 'Ada yang diganti', mirip: 'Skill lama, angka baru' };
const slug = k => k.replace(/_/g, '-');
HEROES.forEach((h, i) => { h.i = i; h.g = i >> 4; }); ITEMS.forEach((x, i) => { x.i = i; });
/* petak ke-i dari sprite hasil build_img.py */
const spr = (cls, file, i, cols, n) => { const rows = Math.ceil(n / cols), y = rows > 1 ? (i / cols | 0) / (rows - 1) * 100 : 0; return `<span class="sp ${cls}" aria-hidden="true" style="background-image:url(img/${file}.webp);background-size:${cols * 100}% ${rows * 100}%;background-position:${(i % cols) / (cols - 1) * 100}% ${y}%"></span>`; };
const itemPic = i => spr('ii', 'items', i.i, 16, ITEMS.length);

/* ---------- ikon map ---------- */
const svg = (b, a = '') => `<svg viewBox="0 0 24 24" aria-hidden="true" ${a}>${b}</svg>`;
const dot = (c, t, dark) => svg(`<circle cx="12" cy="12" r="10.5" fill="${c}" stroke="#101518" stroke-width="2"/><text x="12" y="16.6" text-anchor="middle" font-size="13" font-weight="700" font-family="Alegreya Sans,sans-serif" fill="${dark ? '#101518' : '#fff'}">${t}</text>`);
const eye = c => svg(`<path d="M12 2c4 0 7 3.1 7 7 0 3-1.700 5-3.500 6.300L14.500 22h-5L8.500 15.300C6.700 14 5 12 5 9c0-3.900 3-7 7-7z" fill="${c}" stroke="#101518" stroke-width="1.600"/><circle cx="12" cy="9" r="3.600" fill="#101518"/><circle cx="12" cy="9" r="1.500" fill="#fff"/>`);
const ICON = {
  obs: eye('#eebd4d'), sen: eye('#74b9e0'),
  tower: c => svg(`<path d="M5 3h3v3h2.500V3h3v3H16V3h3v7l-2 2v9H7v-9l-2-2z" fill="${c}" stroke="#101518" stroke-width="1.500"/>`),
  fort: c => svg(`<path d="M12 1l9 8-3 13H6L3 9z" fill="${c}" stroke="#101518" stroke-width="1.500"/><path d="M12 6l4 4-4 8-4-8z" fill="#101518" opacity=".55"/>`),
  rosh: svg('<path d="M3 3c1 4 3 5 4 5.500C8.500 7.500 10 7 12 7s3.500.5 5 1.500C18 8 20 7 21 3c2 6 0 10-2.500 11.500C18 19 15 22 12 22s-6-3-6.500-7.500C3 13 1 9 3 3z" fill="#e0553c" stroke="#101518" stroke-width="1.400"/><path d="M7.500 12.500l3.200 1.500-2.500 1zM16.500 12.500L13.300 14l2.500 1z" fill="#101518"/>'),
  torm: svg('<path d="M12 1.500l9 5.200v10.600l-9 5.200-9-5.200V6.700z" fill="#8f7be0" stroke="#101518" stroke-width="1.500"/><path d="M12 6.500l4.700 5.500L12 17.500 7.300 12z" fill="#efe9ff"/>'),
  lotus: svg('<path d="M12 3c2.500 3 3.500 6 3 9 1.500-2.500 4-4 7-4-.3 6-4 11-10 11S2.300 14 2 8c3 0 5.500 1.500 7 4-.5-3 .5-6 3-9z" fill="#ec8fb8" stroke="#101518" stroke-width="1.400"/>'),
  wisdom: svg('<path d="M12 1.500l3 6.800 7.300.7-5.500 4.900 1.600 7.200L12 17.300l-6.400 3.800 1.600-7.200L1.700 9l7.300-.7z" fill="#a9d6ff" stroke="#101518" stroke-width="1.400"/>'),
  gate: svg('<circle cx="12" cy="12" r="8.500" fill="none" stroke="#101518" stroke-width="6"/><circle cx="12" cy="12" r="8.500" fill="none" stroke="#5fd6c4" stroke-width="3.200"/><circle cx="12" cy="12" r="3" fill="#5fd6c4"/>'),
  outpost: svg('<path d="M5 22V2h2l12 4.500L8 11v11z" fill="#fff" stroke="#101518" stroke-width="1.500"/>'),
  watcher: svg('<path d="M1.500 12S5.500 5 12 5s10.500 7 10.500 7-4 7-10.500 7S1.500 12 1.500 12z" fill="#d9d3bd" stroke="#101518" stroke-width="1.500"/><circle cx="12" cy="12" r="3.500" fill="#101518"/>'),
  power: svg('<path d="M14 1L4 14h6l-1 9 11-14h-7z" fill="#ff9d3c" stroke="#101518" stroke-width="1.500"/>'),
  bounty: svg('<circle cx="12" cy="12" r="9.500" fill="#f3cf5b" stroke="#101518" stroke-width="1.600"/><path d="M12 6v12M8.500 9h5a2 2 0 010 5h-4" stroke="#101518" stroke-width="2" fill="none"/>'),
  shop: svg('<path d="M4 8h16l-1.500 13h-13z" fill="#c9a46b" stroke="#101518" stroke-width="1.500"/><path d="M8 9V6a4 4 0 018 0v3" fill="none" stroke="#101518" stroke-width="2"/>'),
};
const CAMP = [['S', '#7fae62', 'Camp kecil'], ['M', '#c79a3e', 'Camp medium'], ['L', '#c86a3a', 'Camp besar'], ['A', '#9c5bd0', 'Camp ancient']];

/* ---------- komponen kecil ---------- */
const pic = h => spr('hi', 'heroes', h.i, 16, HEROES.length);
const item = (k, note) => { const i = IT[k]; if (!i) return ''; return `<a class="it" href="#item-${slug(k)}">${itemPic(i)}${esc(i.n)}${note ? ` <span class="mut num">${note}</span>` : ''}</a>`; };
const li = a => `<ul>${a.map(x => `<li>${x}</li>`).join('')}</ul>`;
const chips = (name, opts, cur) => `<div class="chips" role="group">${opts.map(([v, t]) => `<button class="chip" data-${name}="${v}" aria-pressed="${String(cur) === String(v)}">${t}</button>`).join('')}</div>`;

/* ================= HOME ================= */
function home() {
  view.innerHTML = `<div class="wrap">
  <h1>Lu pensiun 2023. Ini Dota yang sekarang.</h1>
  <p style="margin-top:12px;font-size:1.15rem">${C.intro}</p>
  <section style="margin-top:34px"><h2>Yang paling beda</h2><p>Dibandingkan patch 7.35, versi terakhir di 2023.</p>
  <table class="vs"><thead><tr><th>Hal</th><th>2023</th><th>Sekarang</th></tr></thead><tbody>
  ${C.thenNow.map(([a, b, c]) => `<tr><td>${a}</td><td data-l="2023">${b}</td><td data-l="Sekarang">${c}</td></tr>`).join('')}</tbody></table></section>
  <section><h2>Map 2023 lawan map sekarang</h2><p>Geser garisnya.</p>
  <div class="two"><div class="cmp" style="--p:50%"><img src="img/map-742.webp" alt="Map Dota 2 patch 7.42" width="1800" height="1800"><img class="a" src="img/map-735.webp" alt="Map Dota 2 patch 7.35" width="1200" height="1200"><i class="bar"></i><span class="l">2023</span><span class="r">Sekarang</span><input type="range" min="0" max="100" value="50" aria-label="Geser untuk membandingkan map 2023 dan sekarang"></div>
  <div class="stack">${li(C.mapDiff)}<div class="chips"><a class="chip" href="#map-objektif">Buka map objektif</a><a class="chip" href="#map">Buka simulasi ward</a></div></div></div></section>
  <section><h2>Rencana balik main</h2><p>Urutan yang masuk akal buat 10 game pertama.</p><ol class="plan">${C.plan.map(([a, b]) => `<li><div><b>${a}</b><br>${b}</div></li>`).join('')}</ol></section>
  <section><h2>Istilah yang belum ada waktu lu main</h2><dl class="kv" style="gap:10px 20px;margin-top:14px">${C.glossary.map(([a, b]) => `<dt style="color:var(--text);font-weight:700">${a}</dt><dd style="max-width:64ch">${b}</dd>`).join('')}</dl></section>
  </div>`;
  const c = $('.cmp'); $('input', c).addEventListener('input', e => c.style.setProperty('--p', e.target.value + '%'));
}

/* ================= MAP ================= */
const P = v => (v + M.crop) / (2 * M.crop) * 100;
const S = { mode: 'ward', side: 'rad', ph: 0, ty: 'obs', ar: 'all', sel: null, t: 0, mine: [], place: 'obs', msel: null, obj: null };
const R = { obs: 1600, sen: 1050 };
let world, box, T = { x: 0, y: 0, k: 1 };

function clockState(t) {
  const day = Math.floor(t / 5) % 2 === 0;
  return { day, rosh: t < 15 ? 'top' : day ? 'top' : 'bot', torm: t < 15 ? null : day ? 'bot' : 'top' };
}
function nextEvents(t) {
  const up = (first, every) => t <= first ? first : first + Math.ceil((t - first) / every) * every;
  const e = [[up(0, 4), 'Bounty rune di jungle dua tim'], [up(3, 3), 'Lotus baru di dua kolam'], [up(7, 7), 'Wisdom Shrine terisi'],
    [t <= 2 ? 2 : t <= 4 ? 4 : up(6, 2), t <= 4 ? 'Water rune di dua sisi river' : 'Power rune di salah satu sisi river'],
    [t < 30 ? up(5, 5) : up(30, 2.5), 'Wave dengan siege creep'], [(Math.floor(t / 5) + 1) * 5, clockState(t).day ? 'Malam: Roshan dan Tormentor bertukar sisi' : 'Siang: Roshan dan Tormentor bertukar sisi']];
  if (t < 15) { e.pop(); e.push([15, 'Malam: Tormentor pertama muncul di kiri atas, Roshan pindah ke pit bawah']); }
  return e.sort((a, b) => a[0] - b[0]);
}
const mm = t => `${Math.floor(t)}:${String(Math.round(t % 1 * 60)).padStart(2, '0')}`;

function mk(x, y, cls, ic, label, attr = '') {
  if (attr === 'off') return `<span class="mk pas ${cls}" style="left:${P(x)}%;top:${100 - P(y)}%">${ic}</span>`;   // cuma hiasan, jangan nelan tap
  return `<button class="mk ${cls}" style="left:${P(x)}%;top:${100 - P(y)}%" aria-label="${esc(label)}" title="${esc(label)}" ${attr}>${ic}</button>`;
}
function objMarkers() {
  const O = M.obj, live = S.mode === 'obj', st = clockState(S.t); let h = '';
  const col = (x, y) => x + y < 0 ? '#9cc062' : '#dd7458', a = (k, i) => live ? `data-obj="${k}" data-i="${i}"` : 'off';
  const add = (k, cls, ic, name, off) => O[k].forEach((o, i) => { const c = typeof cls === 'function' ? cls(o) : cls; h += mk(o[0], o[1], `${c} ${off && off(o) ? 'off' : ''} ${S.obj && S.obj.k === k && S.obj.i === i ? 'sel' : ''}`, typeof ic === 'function' ? ic(o) : ic, typeof name === 'function' ? name(o) : name, a(k, i)); });
  if (live) add('camp', 's', o => dot(CAMP[o[2]][1], CAMP[o[2]][0]), o => CAMP[o[2]][2]);
  if (live) add('watcher', 's', ICON.watcher, 'Watcher');
  add('tower', 's', o => ICON.tower(col(o[0], o[1])), o => `Tower tier ${o[2]}`);
  add('fort', '', o => ICON.fort(col(o[0], o[1])), 'Ancient');
  add('shop', 's', ICON.shop, o => Math.abs(o[0]) > 6000 ? 'Shop base' : 'Secret Shop');
  add('outpost', '', ICON.outpost, 'Outpost'); add('gate', '', ICON.gate, 'Twin Gate'); add('lotus', '', ICON.lotus, 'Lotus Pool');
  add('wisdom', '', ICON.wisdom, 'Wisdom Shrine'); add('power', '', ICON.power, 'Titik power rune'); add('bounty', '', ICON.bounty, 'Bounty rune');
  const pos = o => o[0] < o[1] ? 'top' : 'bot';
  add('rosh', 'b', ICON.rosh, 'Pit Roshan', live ? o => pos(o) !== st.rosh : null);
  add('torm', 'b', ICON.torm, 'Tormentor', live ? o => pos(o) !== st.torm : null);
  return h;
}
/* camp dianggap kelihatan kalau minimal sepertiga area 5x5 sel di tengahnya kebuka */
const NEAR = [-2, -1, 0, 1, 2].flatMap(i => [-2, -1, 0, 1, 2].map(j => [i * M.cell, j * M.cell]));
const campsIn = v => { const s = new Set(v.cells); return M.obj.camp.filter(([x, y]) => NEAR.filter(d => s.has(V.idx(x + d[0], y + d[1]))).length >= 8); };
const wardCamps = w => w.camps ||= w.t === 'obs' ? campsIn(V.see(w.x, w.y, R.obs)) : [];
const areaOf = w => w.a === 'mid' ? 'mid' : (w.a === 'bot') === (S.side === 'rad') ? 'safe' : 'off';
const campText = L => Object.entries(L.reduce((n, c) => (n[c[2]] = (n[c[2]] || 0) + 1, n), {})).map(([t, n]) => `${n} ${CAMP[t][2].toLowerCase()}`).join(', ');
const wardList = () => {
  const use = w => w.use[S.side][S.ph][0], L = WARDS.filter(w => w.t === S.ty).sort((a, b) => use(b) - use(a));
  if (S.ty === 'sen') return L.filter(w => use(w) >= 3).slice(0, 14);
  if (S.ar === 'jgl') return L.filter(w => use(w) >= 1 && wardCamps(w).length).sort((a, b) => wardCamps(b).length - wardCamps(a).length);
  if (S.ar !== 'all') return L.filter(w => use(w) >= 1 && areaOf(w) === S.ar);
  if (S.ph) return L.filter(w => use(w) >= 3).slice(0, 14);
  return ['mid', 'safe', 'off'].flatMap(k => L.filter(w => use(w) >= 3 && areaOf(w) === k).slice(0, 5)).sort((a, b) => use(b) - use(a));   // fase lane: tiap area kebagian
};

function draw() {                                        // isi dunia: marker, fog, lingkaran jangkauan
  let h = objMarkers(), rings = '', fogW = [];
  if (S.mode === 'ward') {
    for (const w of wardList()) h += mk(w.x, w.y, `ward ${S.sel === w.id ? 'sel' : ''}`, ICON[w.t], w.n, `data-ward="${w.id}"`);
    const w = WARDS.find(x => x.id === S.sel);
    if (w) { fogW = [w]; for (const c of wardCamps(w)) h += mk(c[0], c[1], 's', dot(CAMP[c[2]][1], CAMP[c[2]][0]), CAMP[c[2]][2], 'off'); }
  } else if (S.mode === 'mine') {
    S.mine.forEach((w, i) => h += mk(w.x, w.y, `ward mine ${S.msel === i ? 'sel' : ''}`, ICON[w.t], `Ward ${i + 1}`, `data-mine="${i}"`)); fogW = S.mine;
  }
  $('.pins', world).innerHTML = h;
  for (const w of fogW) rings += `<circle cx="${P(w.x)}" cy="${100 - P(w.y)}" r="${R[w.t] / (2 * M.crop) * 100}" fill="${w.t === 'sen' ? 'rgba(116,185,224,.14)' : 'none'}" stroke="${w.t === 'sen' ? '#74b9e0' : '#eebd4d'}" stroke-width=".28" stroke-dasharray="${w.t === 'sen' ? '' : '1 .8'}" vector-effect="none"/>`;
  $('.rings', world).innerHTML = rings; fog(fogW.filter(w => w.t === 'obs'));
}
function fog(ws) {
  const cv = $('canvas', world), n = V.N, g = cv.getContext('2d'); g.clearRect(0, 0, n, n); if (!ws.length) return;
  const im = g.createImageData(n, n), d = im.data;
  for (let i = 0; i < n * n; i++) { d[i * 4] = 8; d[i * 4 + 1] = 11; d[i * 4 + 2] = 14; d[i * 4 + 3] = 128; }
  for (const w of ws) for (const c of V.see(w.x, w.y, R.obs).cells) { const i = ((n - 1 - (c / n | 0)) * n + c % n) * 4; d[i] = 255; d[i + 1] = 214; d[i + 2] = 110; d[i + 3] = 40; }
  g.putImageData(im, 0, 0);
}
function apply(ease) {
  const w = box.clientWidth; T.k = Math.min(6, Math.max(1, T.k));
  T.x = Math.min(0, Math.max(w - w * T.k, T.x)); T.y = Math.min(0, Math.max(w - w * T.k, T.y));
  world.classList.toggle('ease', !!ease); world.style.transform = `translate(${T.x}px,${T.y}px) scale(${T.k})`; world.style.setProperty('--k', T.k); box.style.touchAction = T.k > 1 ? 'none' : 'pan-y';
}
function zoomAt(f, cx, cy, ease) { const k = Math.min(6, Math.max(1, T.k * f)), r = k / T.k; T.x = cx - (cx - T.x) * r; T.y = cy - (cy - T.y) * r; T.k = k; apply(ease); }
function toWorld(e) { const r = box.getBoundingClientRect(), w = r.width; return [((e.clientX - r.left - T.x) / T.k / w) * 2 * M.crop - M.crop, M.crop - ((e.clientY - r.top - T.y) / T.k / w) * 2 * M.crop]; }
let tt; function toast(m) { const t = $('.toast', box); t.textContent = m; t.hidden = false; clearTimeout(tt); tt = setTimeout(() => t.hidden = true, 2600); }

function snap(x, y) {                                    // geser ke titik sah terdekat dalam 2 sel
  if (!V.why(x, y)) return [x, y];
  for (let r = 1; r <= 2; r++) for (let dx = -r; dx <= r; dx++) for (let dy = -r; dy <= r; dy++) if (!V.why(x + dx * 64, y + dy * 64)) return [x + dx * 64, y + dy * 64];
  return null;
}
function put(x, y) {
  const s = snap(x, y); if (!s) return toast(V.why(x, y));
  if (S.mine.length >= 8) return toast('Maksimal 8 ward. Hapus salah satu dulu.');
  S.mine.push({ t: S.place, x: Math.round(s[0]), y: Math.round(s[1]) }); S.msel = S.mine.length - 1; save(); draw(); side();
}
const save = () => { try { localStorage.setItem('dota2-wards', JSON.stringify(S.mine)); } catch (e) {} };

function gestures() {
  const pts = new Map(); let moved = 0, start = null, drag = null, pinch = 0;
  box.addEventListener('pointerdown', e => {
    if (e.target.closest('.zoom')) return;
    pts.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; start = [e.clientX - T.x, e.clientY - T.y];
    const m = e.target.closest('[data-mine]'); drag = m ? +m.dataset.mine : null;
    if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); drag = null; }
  });
  addEventListener('pointermove', e => {
    if (!box.isConnected || !pts.has(e.pointerId)) return;
    const p = pts.get(e.pointerId); moved += Math.hypot(e.clientX - p[0], e.clientY - p[1]); pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), r = box.getBoundingClientRect(); zoomAt(d / pinch, (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top); pinch = d; moved = 99; return; }
    if (moved < 6) return;
    if (drag != null) { const s = snap(...toWorld(e)); if (s) { Object.assign(S.mine[drag], { x: Math.round(s[0]), y: Math.round(s[1]) }); S.msel = drag; draw(); side(); } return; }
    T.x = e.clientX - start[0]; T.y = e.clientY - start[1]; apply();
  });
  const end = e => { if (!pts.has(e.pointerId)) return; pts.delete(e.pointerId); if (drag != null && moved >= 6) save(); if (pts.size === 1) { const [p] = pts.values(); start = [p[0] - T.x, p[1] - T.y]; } setTimeout(() => { if (!pts.size) moved = 0; drag = null; }, 0); };
  addEventListener('pointerup', end); addEventListener('pointercancel', end);
  box.addEventListener('click', e => {
    if (moved >= 6) return; const z = e.target.closest('[data-z]');
    if (z) { const c = box.clientWidth / 2; return z.dataset.z === '0' ? (T = { x: 0, y: 0, k: 1 }, apply(1)) : zoomAt(z.dataset.z === '+' ? 1.6 : 1 / 1.6, c, c, 1); }
    const w = e.target.closest('[data-ward]'), m = e.target.closest('[data-mine]'), o = e.target.closest('[data-obj]');
    if (w) return pick(w.dataset.ward); if (m) { S.msel = +m.dataset.mine; draw(); return side(); }
    if (o) { S.obj = { k: o.dataset.obj, i: +o.dataset.i }; draw(); side(); return; }
    if (S.mode === 'mine') put(...toWorld(e));
  });
  box.addEventListener('wheel', e => { if (!e.ctrlKey && T.k === 1 && e.deltaY > 0) return; e.preventDefault(); const r = box.getBoundingClientRect(); zoomAt(Math.exp(-e.deltaY * .0016), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
}
function pick(id) { S.sel = S.sel === id ? null : id; draw(); side(); if (S.sel && innerWidth < 981) $('.info')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }

const PH = ['0 sampai 8 menit', '8 sampai 25 menit', '25 menit ke atas'], SD = { rad: 'Radiant', dire: 'Dire' };
function wardInfo(w) {
  const u = w.use[S.side][S.ph], v = V.see(w.x, w.y, R.obs), dw = u[1];
  return `<div class="info" aria-live="polite"><h3>${ICON[w.t].replace('<svg', '<svg width="24"')}${w.n}</h3><p>${w.why}</p>
  ${w.t === 'obs' ? `<div><div class="meter" role="img" aria-label="Vision ${v.pct} persen"><i style="width:${v.pct}%"></i></div><p class="small mut" style="margin-top:5px">${v.pct}% area jangkauannya kebuka. Sisanya ketutup pohon atau high ground.</p></div>` : ''}
  <dl class="kv">${w.t === 'obs' ? `<dt>Camp kelihatan</dt><dd class="num">${campText(wardCamps(w)) || 'nggak ada'}</dd>` : ''}<dt>Dipakai ${SD[S.side]}</dt><dd class="num">${u[0]}% dari ${C.pro.n} match pro</dd>
  ${dw != null ? `<dt>Hilang sebelum habis</dt><dd class="num">${dw}%${dw >= 50 ? `, separuhnya hilang dalam ${dec(u[2])} menit` : ''}</dd>` : ''}</dl>
  ${w.tip ? `<p>${w.tip}</p>` : ''}</div>`;
}
function side() {
  const el = $('.side'); let h = '';
  if (S.mode === 'ward') {
    const L = wardList(), w = WARDS.find(x => x.id === S.sel);
    h = `<div class="field"><span>Ward</span>${chips('ty', [['obs', 'Observer'], ['sen', 'Sentry']], S.ty)}</div>
    <div class="field"><span>Tim lu</span>${chips('side', [['rad', 'Radiant'], ['dire', 'Dire']], S.side)}</div>
    <div class="field"><span>Menit</span>${chips('ph', [[0, '0–8'], [1, '8–25'], [2, '25+']], S.ph)}</div>
    ${S.ty === 'obs' ? `<div class="field"><span>Area</span>${chips('ar', [['all', 'Ringkasan'], ['safe', 'Safe lane'], ['off', 'Offlane'], ['mid', 'Mid dan rune'], ['jgl', 'Lihat isi jungle']], S.ar)}</div>` : ''}
    ${S.ty === 'obs' && S.ar !== 'all' ? `<p class="mut">${S.ar === 'jgl' ? C.wardArea.jgl : C.wardArea[S.ar][S.side]}</p>` : ''}
    ${w ? wardInfo(w) : S.ty === 'obs' && S.ar !== 'all' ? '' : `<p class="mut">${C.wardIntro[S.ty][S.ph]}</p>`}
    <div class="list">${L.map(x => `<button data-ward="${x.id}" aria-pressed="${x.id === S.sel}">${ICON[x.t]}<span>${x.n}</span><span class="num mut">${S.ty === 'obs' && S.ar === 'jgl' ? wardCamps(x).length + ' camp, ' : ''}${x.use[S.side][S.ph][0]}%</span></button>`).join('')}</div>
    <p class="small mut">Persen = seberapa sering ${SD[S.side]} memasang ward di sekitar titik itu pada ${PH[S.ph]}, dari ${C.pro.n} match pro patch 7.42.</p>`;
  } else if (S.mode === 'mine') {
    const obs = S.mine.filter(w => w.t === 'obs'), all = new Set(); obs.forEach(w => V.see(w.x, w.y, R.obs).cells.forEach(c => all.add(c)));
    const w = S.mine[S.msel];
    h = `<div class="field"><span>Yang ditaruh</span>${chips('place', [['obs', 'Observer'], ['sen', 'Sentry']], S.place)}</div>
    <p class="mut">Klik map buat pasang ward. Geser ward buat lihat vision-nya berubah. Titik yang nggak sah di game juga ditolak di sini.</p>
    ${w ? `<div class="info"><h3>${ICON[w.t].replace('<svg', '<svg width="24"')}Ward ${S.msel + 1}</h3>${w.t === 'obs' ? (v => `<div class="meter"><i style="width:${v.pct}%"></i></div><p><b>${v.pct}%</b> jangkauan kebuka, di ketinggian level ${v.level}. ${v.pct >= 80 ? 'Vision-nya lega.' : v.pct >= 50 ? 'Lumayan, tapi ada sisi yang ketutup.' : 'Banyak ketutup. Coba geser ke tempat lebih tinggi atau menjauh dari pohon.'}</p>${seen(w, v)}`)(V.see(w.x, w.y, R.obs)) : '<p>Sentry membuka ward dan unit invisible dalam radius 1.050. Dia nggak kasih vision sendiri, jadi lu tetap butuh orang atau observer di dekatnya.</p>'}<div class="chips"><button class="chip" data-del>Hapus ward ini</button></div></div>` : ''}
    ${S.mine.length ? `<p class="num">${obs.length} observer dan ${S.mine.length - obs.length} sentry terpasang.</p><div class="chips"><button class="chip" data-clear>Hapus semua</button></div>` : ''}`;
  } else {
    const o = S.obj && C.obj[S.obj.k === 'camp' ? 'camp' + M.obj.camp[S.obj.i][2] : S.obj.k];
    h = `<div class="info"><h3>Berikutnya</h3><div class="next">${nextEvents(S.t).map(([t, n]) => `<b class="num">${mm(t)}</b><span>${n}</span>`).join('')}</div></div>
    ${o ? `<div class="info" aria-live="polite"><h3>${o[0]}</h3>${li(o[1])}</div>` : '<p class="mut">Klik ikon di map buat baca aturannya. Geser jam di bawah map buat lihat posisi Roshan dan Tormentor.</p>'}
    <div class="list" style="border:0"><p class="small mut" style="display:flex;flex-wrap:wrap;gap:4px 16px">${CAMP.map(c => `<span><b style="color:${c[1]}">${c[0]}</b> ${c[2].toLowerCase()}</span>`).join('')}</p></div>`;
  }
  el.innerHTML = h;
}
function seen(w, v) {
  const N = { rosh: 'pit Roshan', torm: 'Tormentor', lotus: 'Lotus Pool', wisdom: 'Wisdom Shrine', gate: 'Twin Gate', outpost: 'outpost', power: 'power rune', bounty: 'bounty rune', shop: 'secret shop' }, s = [];
  for (const k in N) if (M.obj[k].some(([x, y]) => [[0, 0], [-128, 0], [128, 0], [0, 128], [0, -128]].some(d => V.sees(v, x + d[0], y + d[1])))) s.push(N[k]);
  const c = campsIn(v).length; if (c) s.push(`${c} camp jungle`);
  return s.length ? `<p>Kelihatan dari sini: ${s.join(', ')}.</p>` : '';
}
function map(sub) {
  S.mode = sub === 'objektif' ? 'obj' : sub === 'coba' ? 'mine' : 'ward';
  try { if (!S.mine.length) S.mine = JSON.parse(localStorage.getItem('dota2-wards') || '[]').filter(w => R[w.t] && isFinite(w.x) && isFinite(w.y)); } catch (e) {}
  view.innerHTML = `<div class="wrap"><h1>${{ ward: 'Titik ward', obj: 'Isi map', mine: 'Coba pasang ward' }[S.mode]}</h1>
  <p style="margin:8px 0 16px" class="mut">${C.mapSub[S.mode]}</p>
  <nav class="chips" aria-label="Mode map">${[['', 'Titik ward pro', 'ward'], ['-coba', 'Pasang sendiri', 'mine'], ['-objektif', 'Objektif dan camp', 'obj']].map(([h, t, m]) => `<a class="chip" href="#map${h}" ${S.mode === m ? 'aria-current="page"' : ''}>${t}</a>`).join('')}</nav>
  <div class="mapgrid"><div class="mapcol"><div class="map"><div class="world"><img src="img/map-742.webp" alt="Map Dota 2 patch 7.42" width="1800" height="1800"><canvas width="${V.N}" height="${V.N}"></canvas><svg class="rings" viewBox="0 0 100 100"></svg><div class="pins"></div></div>
  <div class="zoom"><button data-z="+" aria-label="Perbesar">+</button><button data-z="-" aria-label="Perkecil">−</button><button data-z="0" aria-label="Kembali ke ukuran awal" style="font-size:.95rem">1:1</button></div><div class="toast" role="status" hidden></div></div>
  ${S.mode === 'obj' ? `<div class="clock"><output class="num" for="jam">${mm(S.t)}</output><input id="jam" type="range" min="0" max="60" step="0.5" value="${S.t}" aria-label="Menit game"><small></small></div>` : ''}</div><div class="side"></div></div></div>`;
  box = $('.map'); world = $('.world'); T = { x: 0, y: 0, k: 1 };
  const cv = $('canvas', world), a = M.org - M.cell / 2, full = V.N * M.cell / (2 * M.crop) * 100;
  Object.assign(cv.style, { left: P(a) + '%', top: 100 - P(a + V.N * M.cell) + '%', width: full + '%', height: full + '%' });
  if (S.mode === 'ward' && !S.sel) S.sel = wardList()[0]?.id;
  gestures(); draw(); side(); apply();
  const ck = $('#jam'); if (ck) { const up = () => { S.t = +ck.value; $('.clock output').textContent = mm(S.t); const s = clockState(S.t); $('.clock small').textContent = `${s.day ? 'Siang' : 'Malam'}. Roshan di pit ${s.rosh === 'top' ? 'atas' : 'bawah'}. ${s.torm ? `Tormentor di ${s.torm === 'top' ? 'kiri atas' : 'kanan bawah'}.` : 'Tormentor belum muncul.'}`; draw(); side(); }; ck.addEventListener('input', up); up(); }
  $('.side').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.ward) return pick(d.ward);
    if (d.ty) S.ty = d.ty; if (d.side) S.side = d.side; if (d.ar) S.ar = d.ar; if (d.ph) S.ph = +d.ph; if (d.place) S.place = d.place;
    if (d.ty || d.side || d.ph || d.ar) S.sel = wardList()[0]?.id;
    if ('del' in d) { S.mine.splice(S.msel, 1); S.msel = S.mine.length ? 0 : null; save(); } if ('clear' in d) { S.mine = []; S.msel = null; save(); }
    const key = Object.keys(d)[0], val = d[key]; draw(); side(); $(`.side [data-${key}="${val}"]`)?.focus({ preventScroll: true });
  });
}

/* ================= HERO ================= */
const F = { pos: '', attr: '', q: '', deep: false, lv: '' };
const deep = k => C.deep[k];
function heroes(pos) {
  if (pos !== undefined && pos !== '') F.pos = pos;
  view.innerHTML = `<div class="wrap"><h1>Hero</h1><p class="mut" style="margin-top:8px">${C.heroSub}</p>
  <div class="tools"><input class="search" type="search" placeholder="Cari hero, misalnya AM atau Jugg" aria-label="Cari hero" value="${esc(F.q)}">
  <div class="field"><span>Posisi</span>${chips('pos', [['', 'Semua'], ...Object.entries(POS), ['j', 'Jungle']], F.pos)}</div>
  <div class="field"><span>Saring</span><div class="chips"><button class="chip" data-deep aria-pressed="${F.deep}">40 pilihan buat balik main</button>${['baru', 'rework', 'beda'].map(l => `<button class="chip" data-lv="${l}" aria-pressed="${F.lv === l}">${LV[l]}</button>`).join('')}</div></div>
  <div class="field"><span>Atribut</span>${chips('attr', [['', 'Semua'], ...Object.entries(ATTR)], F.attr)}</div></div>
  <p class="mut num" id="cnt" role="status" style="margin-bottom:12px"></p><div class="hgrid"></div></div>`;
  const list = () => {
    const q = F.q.trim().toLowerCase();
    const L = HEROES.filter(h => (!F.pos || (F.pos === 'j' ? C.jungle[h.k] : h.pos.includes(+F.pos))) && (!F.attr || h.attr === F.attr) && (!F.deep || deep(h.k)) && (!F.lv || h.lv === F.lv) && (!q || h.n.toLowerCase().includes(q) || (h.al || []).some(a => a.toLowerCase().startsWith(q))));
    $('#cnt').textContent = `${L.length} hero${F.pos === 'j' && L.length ? ' yang cepat bersihin jungle' : ''}`;
    $('.hgrid').innerHTML = L.map(h => `<a class="hc a-${h.attr}" href="#hero-${slug(h.k)}"><span class="pic">${pic(h)}${deep(h.k) ? '<span class="star">Pilihan</span>' : ''}</span><span class="nm">${esc(h.n)}</span><span class="sub">${h.pos.map(p => POS[p]).join(', ') || 'Fleksibel'}</span></a>`).join('') || '<p style="grid-column:1/-1">Nggak ada yang cocok. Longgarin saringannya.</p>';
  };
  list();
  $('.search').addEventListener('input', e => { F.q = e.target.value; list(); });
  $('.tools').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if ('pos' in d) F.pos = d.pos; if ('attr' in d) F.attr = d.attr; if ('lv' in d) F.lv = F.lv === d.lv ? '' : d.lv; if ('deep' in d) F.deep = !F.deep;
    $$('.tools button').forEach(x => { const y = x.dataset; x.setAttribute('aria-pressed', 'pos' in y ? y.pos === F.pos : 'attr' in y ? y.attr === F.attr : 'lv' in y ? y.lv === F.lv : F.deep); }); list(); });
}
const loaded = {};
const load = g => loaded[g] ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = `data/h/${g}.js`; s.onload = ok; s.onerror = () => { delete loaded[g]; no(); }; document.head.append(s); });

async function hero(k) {
  const h = HB[k]; if (!h) return notFound(); const token = location.hash;
  view.innerHTML = `<div class="wrap"><p class="mut">Memuat ${esc(h.n)}…</p></div>`;
  try { await load(h.g); } catch (e) { view.innerHTML = `<div class="wrap"><h1>${esc(h.n)}</h1><p style="margin-top:12px">Data hero gagal dimuat. Cek koneksi, lalu buka lagi halaman ini.</p></div>`; return; }
  if (location.hash !== token) return;
  const part = window.HERO_D[h.g], d = part[k], abN = Object.values(part).reduce((n, x) => n + x.ab.filter(q => q.i != null).length, 0), g = deep(k), st = h.st;
  const beh = { 'No Target': 'tanpa target', 'Unit Target': 'target unit', 'Point Target': 'target titik', Passive: 'pasif', AOE: 'area', Channeled: 'channeling', Toggle: 'toggle', Autocast: 'autocast' };
  const abil = a => `<div class="ab">${a.i == null ? '<span class="sp"></span>' : spr('', `ab-${h.g}`, a.i, 12, abN)}<div class="stack" style="gap:7px"><h3>${esc(a.n)}<small>${[a.innate ? 'bawaan (innate)' : '', ...a.b.map(b => beh[b]).filter(Boolean)].filter(Boolean).join(', ')}${d.added.includes(a.n) ? ' <span class="tag lv-baru">baru sejak 2023</span>' : ''}</small></h3>
    <p class="d" lang="en">${esc(a.d)}</p><p class="meta num">${[a.cd && `Cooldown ${esc(a.cd)}`, a.mc && `Mana ${esc(a.mc)}`, a.dt && `Damage ${esc(a.dt)}`, a.bkb && `Tembus BKB: ${/^y/i.test(a.bkb) ? 'ya' : 'tidak'}`].filter(Boolean).join(' · ')}</p>
    ${a.a.length ? `<p class="meta num" lang="en">${a.a.map(([x, y]) => `${esc(x)}: ${esc(y)}`).join(' · ')}</p>` : ''}</div></div>`;
  const vis = d.ab.filter(a => !a.hidden || a.innate);
  const builds = (h.b || []).map(b => `<h3 style="margin-top:18px">${POS[b.p]}</h3><p class="small mut" style="margin:4px 0 10px">Dari ${b.n} game pro ${b.s === 741 ? 'sejak patch 7.41' : 'di patch 7.42'}. Angkanya median menit item itu jadi.</p><div class="build">${[['Awal', 0, 11], ['Tengah', 11, 24], ['Akhir', 24, 99]].map(([t, x, y]) => { const L = b.i.filter(i => i[2] >= x && i[2] < y); return L.length ? `<div><b>${t}</b><div class="its">${L.map(i => item(i[0], `${i[2]}'`)).join('')}</div></div>` : ''; }).join('')}</div>`).join('');
  view.innerHTML = `<div class="wrap a-${h.attr}"><p style="margin-bottom:16px"><a href="#hero">Semua hero</a></p>
  <div class="hh"><div class="pic">${pic(h)}</div><div class="stack" style="gap:9px"><h1>${esc(h.n)}</h1>
  <p><span class="tag lv-${h.lv}">${LV[h.lv]}</span>. ${ATTR[h.attr]}${h.oa ? ` (2023: ${ATTR[h.oa]})` : ''}, ${h.atk === 'M' ? 'melee' : 'ranged'}. ${h.pos.map(p => POS[p]).join(', ')}.</p>
  ${st ? `<p class="mut num">Winrate pub 7 hari: ${dec(st.pub[1])}% dari ${fmt(st.pub[0])} pick. Di rank Herald sampai Archon: ${dec(st.low)}%.</p>` : ''}</div></div>
  ${g ? `<section><h2>Cara mainnya</h2><div class="stack" style="margin-top:12px"><p>${g.why}</p><h3>Di lane</h3><p>${g.lane}</p><h3>Setelah lane</h3>${li(g.play)}<h3>Hati-hati lawan</h3><p>${g.hard.map(x => `<a href="#hero-${slug(x)}">${esc(HB[x].n)}</a>`).join(', ')}. ${g.hw}</p>${g.diff ? `<h3>Yang beda buat lu</h3><p>${g.diff}</p>` : ''}</div></section>` : ''}
  ${C.jungle[k] ? `<section><h2>Di jungle</h2><p style="color:var(--text)">${C.jungle[k]}</p></section>` : ''}
  <section><h2>Item</h2>${builds || '<p>Belum cukup game pro di patch ini buat bikin pola build yang bisa dipercaya.</p>'}</section>
  <section><h2>Dulu dan sekarang</h2>${h.lv === 'baru' ? '<p style="color:var(--text)">Hero ini belum ada waktu lu pensiun.</p>' : `<div class="stack">
  ${d.gone.length ? `<div><h3>Skill yang hilang</h3>${li(d.gone.map(a => `<b>${esc(a.n)}</b>: <span lang="en" class="mut">${esc(a.d.split('\n')[0])}</span>`))}</div>` : ''}
  ${d.added.length ? `<div><h3>Skill baru</h3><p>${d.added.map(esc).join(', ')}</p></div>` : ''}
  ${!d.gone.length && !d.added.length ? '<p>Skill aktifnya masih yang lu kenal. Yang nambah: satu innate (efek bawaan gratis), plus angka dan talent yang berubah.</p>' : ''}
  ${d.stat.length ? `<table class="st"><thead><tr><th>Stat</th><th>2023</th><th>Sekarang</th></tr></thead><tbody class="num">${d.stat.map(([a, b, c]) => `<tr><td>${a}</td><td>${dec(b)}</td><td>${dec(c)}</td></tr>`).join('')}</tbody></table>` : ''}</div>`}</section>
  <section><h2>Skill sekarang</h2>${vis.map(abil).join('')}</section>
  <section><h2>Talent</h2><p>Tiap level pilih salah satu. Di level 27 sampai 30 sisanya kebuka juga.</p><table class="tal"><tbody>${d.tal.map((t, i) => `<tr><td lang="en">${esc(t[1] || '')}</td><th>${[10, 15, 20, 25][i]}</th><td lang="en">${esc(t[0] || '')}</td></tr>`).reverse().join('')}</tbody></table></section>
  ${Object.keys(d.agh).length ? `<section><h2>Aghanim</h2>${[['scepter', "Aghanim's Scepter"], ['shard', "Aghanim's Shard"]].map(([s, n]) => d.agh[s] ? `<div class="ab">${itemPic(IT[s === 'scepter' ? 'ultimate_scepter' : 'aghanims_shard'])}<div class="stack" style="gap:6px"><h3>${n}<small>${esc(d.agh[s][0])}</small></h3><p class="d" lang="en">${esc(d.agh[s][1])}</p>${d.oagh[s] && d.oagh[s][1] !== d.agh[s][1] ? `<details><summary>Versi 2023</summary><div><p class="d mut" lang="en">${esc(d.oagh[s][1])}</p></div></details>` : ''}</div></div>` : '').join('')}</section>` : ''}
  ${d.notes.length ? `<section><h2>Riwayat perubahan</h2><p>Catatan resmi Valve sejak 7.36, terbaru di atas. Baris soal facet sengaja dibuang karena facet sudah dihapus.</p><div class="pn">${d.notes.map(([v, rows], i) => `<details ${i ? '' : 'open'}><summary>Patch ${v}</summary><div lang="en">${rows.map(([t, L]) => `<h3>${esc(t)}</h3><ul>${L.map(x => `<li style="white-space:pre-line">${esc(x)}</li>`).join('')}</ul>`).join('')}</div></details>`).join('')}</div></section>` : ''}</div>`;
}

/* ================= ITEM ================= */
const IF = { tab: 'baru', q: '' };
function items(k) {
  if (k && IT[k]) { IF.tab = 'semua'; IF.q = IT[k].n; } else if (k === undefined) { IF.q = ''; if (IF.tab === 'semua') IF.tab = 'baru'; }
  view.innerHTML = `<div class="wrap"><h1>Item</h1><p class="mut" style="margin-top:8px">Dibandingkan dengan toko patch 7.35, akhir 2023.</p>
  <div class="tools">${chips('tab', [['baru', 'Baru'], ['hilang', 'Dihapus'], ['harga', 'Harga berubah'], ['neutral', 'Neutral'], ['semua', 'Semua']], IF.tab)}<input class="search" type="search" placeholder="Cari item" aria-label="Cari item" value="${esc(IF.q)}"></div><div id="iv"></div></div>`;
  const row = i => `<article class="irow">${itemPic(i)}<div class="stack" style="gap:4px"><h3>${esc(i.n)}</h3><p class="num">${i.c ? `<span class="cost">${fmt(i.c)} gold</span>${i.oc ? ` <span class="mut">dulu ${fmt(i.oc)}</span>` : ''}` : ''}${i.t ? `<span class="cost">Tier ${i.t}</span>` : ''}${i.s === 'hilang' ? ' · <span class="lv-rework tag">sudah dihapus</span>' : i.s === 'baru' && IF.tab !== 'baru' && i.c ? ' · <span class="lv-baru tag">baru</span>' : ''}</p>${C.items[i.k] ? `<p>${C.items[i.k]}</p>` : ''}</div>
    <details ${IF.q && IF.q === i.n ? 'open' : ''}><summary>Detail</summary><div class="stack" lang="en" style="gap:8px">${i.parts.length ? `<p lang="id">Dirakit dari: ${i.parts.map(esc).join(', ')}</p>` : ''}${i.at.length ? `<p class="num">${i.at.map(esc).join(' · ')}</p>` : ''}${i.ab.map(a => `<p class="d"><b>${esc(a[1])}</b> (${a[0]}). ${esc(a[2])}</p>`).join('')}${i.notes.length ? `<p lang="id"><b>Perubahan terakhir, patch ${i.notes[0][0]}</b></p><ul>${i.notes[0][1].map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}</div></details></article>`;
  const list = () => {
    const q = IF.q.trim().toLowerCase(), hit = L => L.filter(i => !q || i.n.toLowerCase().includes(q)); let h;
    const grid = L => L.length ? `<div class="ilist">${L.map(row).join('')}</div>` : '<p>Nggak ada item yang cocok.</p>';
    if (IF.tab === 'neutral') h = `<div class="stack" style="margin-bottom:8px">${li(C.neutral)}</div>` + [1, 2, 3, 4].map(t => `<section style="margin-top:34px"><h2>Tier ${t}</h2><p class="num">${C.tierTime[t]}</p>${grid(hit(ITEMS.filter(i => i.t === t && i.s !== 'hilang')))}</section>`).join('');
    else if (IF.tab === 'baru') h = `<p style="margin-bottom:10px">${C.itemNew}</p>` + grid(hit(ITEMS.filter(i => i.s === 'baru' && !i.t)).sort((a, b) => b.c - a.c));
    else if (IF.tab === 'hilang') h = `<p style="margin-bottom:10px">${C.itemGone}</p>` + grid(hit(ITEMS.filter(i => i.s === 'hilang' && i.c)).sort((a, b) => b.c - a.c));
    else if (IF.tab === 'harga') h = grid(hit(ITEMS.filter(i => i.oc && i.s !== 'hilang')).sort((a, b) => Math.abs(b.c - b.oc) - Math.abs(a.c - a.oc)));
    else h = grid(hit(ITEMS));
    $('#iv').innerHTML = h;
  };
  list(); $('.search').addEventListener('input', e => { IF.q = e.target.value; list(); });
  $('.tools').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (!b) return; IF.tab = b.dataset.tab; $$('[data-tab]').forEach(x => x.setAttribute('aria-pressed', x === b)); list(); });
}

/* ================= ROLE ================= */
function role(r) {
  r = C.roles[r] ? r : 'carry'; const g = C.roles[r];
  const mine = Object.keys(C.deep).filter(k => r === 'jungle' ? C.jungle[k] : HB[k].pos.includes(g.p) && C.deep[k].p.includes(g.p));
  view.innerHTML = `<div class="wrap"><h1>Role</h1><nav class="chips" style="margin:18px 0 30px" aria-label="Pilih role">${Object.entries(C.roles).map(([k, x]) => `<a class="chip" href="#role-${k}" ${k === r ? 'aria-current="page"' : ''}>${x.n}</a>`).join('')}</nav>
  <h2>${g.t}</h2><p style="margin-top:8px">${g.intro}</p>
  <section style="margin-top:32px"><h2>Urutan kerja</h2><p>Kolom kiri itu menit game.</p><table class="vs"><tbody>${g.time.map(([a, b]) => `<tr><td class="num">${a}</td><td style="color:var(--text);width:auto" data-l="">${b}</td></tr>`).join('')}</tbody></table></section>
  <section><h2>Kebiasaan 2023 yang harus dibuang</h2>${li(g.old)}</section>
  <section><h2>Hero buat mulai</h2><div class="hgrid" style="margin-top:14px">${mine.map(k => HB[k]).map(h => `<a class="hc a-${h.attr}" href="#hero-${slug(h.k)}"><span class="pic">${pic(h)}</span><span class="nm">${esc(h.n)}</span><span class="sub num">Winrate ${dec(h.st.pub[1])}%</span></a>`).join('')}</div>
  <p style="margin-top:16px;color:var(--text)"><a href="#hero-pos-${g.p || 'j'}">Lihat semua hero ${g.n.toLowerCase()}</a></p></section></div>`;
}
const notFound = () => { view.innerHTML = '<div class="wrap"><h1>Halamannya nggak ada</h1><p style="margin-top:12px"><a href="#mulai">Balik ke depan</a></p></div>'; };

/* ================= ROUTER ================= */
let last = '';
function route() {
  const s = location.hash.replace(/^#/, ''), cut = s.indexOf('-'), top = (cut < 0 ? s : s.slice(0, cut)) || 'mulai', sub = cut < 0 ? undefined : s.slice(cut + 1);
  const key = sub && ((top === 'hero' ? HEROES : top === 'item' ? ITEMS : []).find(x => slug(x.k) === sub) || { k: sub }).k, p = [top, key];
  $$('.top nav a').forEach(a => a.dataset.p === top ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  const keep = top === 'map' && last === 'map' ? scrollY : 0;
  if (top === 'mulai') home(); else if (top === 'map') map(p[1]); else if (top === 'hero') sub?.startsWith('pos-') ? heroes(sub.slice(4)) : p[1] ? hero(p[1]) : heroes(); else if (top === 'item') items(p[1]); else if (top === 'role') role(p[1]); else notFound();
  document.title = ({ map: 'Map dan ward', hero: p[1] && HB[p[1]] ? HB[p[1]].n : 'Hero', item: 'Item', role: 'Role' }[top] || 'Panduan') + ' · Balik ke Dota';
  scrollTo(0, keep); last = top;
}
addEventListener('hashchange', route); addEventListener('resize', () => box?.isConnected && apply()); route();
})();
