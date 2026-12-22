// Maskot Futari: jam weker kartun ala film lawas. Mukanya bukan gambar mati: tiap bagian punya angka
// (senyum, buka mulut, mata, posisi tangan) yang digerakin pakai pegas, jadi ganti ekspresi selalu nyambung.
const PEMANDANGAN = (() => {
  const pakis = (x, y, t, s, miring, n) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="goyang" style="--m:${miring}deg;animation-delay:-${n}s" stroke="var(--daun-g)" stroke-width="1.6" fill="var(--daun)"><path d="M0 0V${-t}" fill="none"/>` + Array.from({ length: Math.floor(t / 13) }, (_, i) => { const yy = -8 - i * 13, k = 1 - i * 13 / t * .55; return `<ellipse cx="${11 * k}" cy="${yy - 4}" rx="${11 * k}" ry="${4.6 * k}" transform="rotate(-32 0 ${yy})"/><ellipse cx="${-11 * k}" cy="${yy - 4}" rx="${11 * k}" ry="${4.6 * k}" transform="rotate(32 0 ${yy})"/>`; }).join('') + '</g></g>';
  return '<svg class="gb" viewBox="0 0 390 232" aria-hidden="true"><circle class="napas" cx="306" cy="56" r="25" fill="var(--matahari)"/><path d="M0 172C50 128 92 142 132 164 178 116 236 122 284 156 322 134 360 138 390 158V232H0Z" fill="var(--bukit)"/><path d="M0 200Q195 176 390 200V232H0Z" fill="var(--tanah)"/>'
    + '<g class="hanyut"><path d="M66 52q6-7 11 0q6-7 11 0M100 34q5-6 9 0q5-6 9 0" stroke="var(--garis-g)" stroke-width="2" fill="none" stroke-linecap="round"/></g><path d="M20 208q30-6 62-2M112 218h34M262 213q36 3 62-1M330 206h36" stroke="var(--garis-g)" stroke-width="1.8" stroke-linecap="round" fill="none"/>'
    + pakis(40, 206, 84, 1, -6, 0) + pakis(70, 210, 52, .9, 10, 1.2) + pakis(352, 206, 92, 1, 6, 2.1) + pakis(324, 211, 50, .9, -12, 3) + '</svg>';
})();

// s senyum, b buka mulut, m mata, (lx,ly) lirikan, (ax,ay) tangan kiri, (bx,by) tangan kanan, y lompat, r miring, br barbel
const POSE = {
  biasa: { s: .75, b: 0, m: 1, lx: 0, ly: 0, ax: -88, ay: 48, bx: 88, by: 48, y: 0, r: 0, br: 0 },
  sapa: { s: .9, b: .45, m: 1, lx: 2, ly: -1, ax: -86, ay: 46, bx: 98, by: -44, y: 0, r: 3, br: 0 },
  girang: { s: 1, b: 1, m: 1, lx: 0, ly: -2, ax: -92, ay: -62, bx: 92, by: -62, y: -6, r: 0, br: 0 },
  tidur: { s: .25, b: .18, m: .06, lx: 0, ly: 2, ax: -74, ay: 58, bx: 74, by: 58, y: 3, r: -6, br: 0 },
  fokus: { s: .15, b: 0, m: .72, lx: 0, ly: 1, ax: -80, ay: 42, bx: 80, by: 42, y: 0, r: 0, br: 0 },
  berat: { s: -.45, b: .4, m: .5, lx: 0, ly: -3, ax: -88, ay: 34, bx: 88, by: 34, y: 1, r: 2, br: 0 },
  angkat: { s: .6, b: .35, m: .9, lx: 0, ly: -4, ax: -64, ay: -96, bx: 64, by: -96, y: 0, r: 0, br: 1 },
  bingung: { s: -.1, b: 0, m: 1, lx: 4, ly: -5, ax: -84, ay: 48, bx: 60, by: 34, y: 0, r: 5, br: 0 }
};
const semuaMaskot = new Map();
const maskot = (kunci, pose = 'biasa') => {
  let a = semuaMaskot.get(kunci);
  if (!a) semuaMaskot.set(kunci, a = buatMaskot());
  a.pose(pose);
  // Dipasang ulang ke halaman bikin animasi CSS mulai dari nol, jadi disamain sama waktu berjalan.
  a.el.style.setProperty('--sinkron', -(performance.now() % 60000) + 'ms');
  return a;
};
// Matanya ngikutin jari, terus balik lagi ke pose semula.
let melirik;
const lirik = (x, y) => {
  clearTimeout(melirik); const ada = [...semuaMaskot.values()].filter(a => a.el.isConnected);
  for (const a of ada) { const r = a.el.getBoundingClientRect(), dx = x - r.left - r.width / 2, dy = y - r.top - r.height * .45, j = Math.hypot(dx, dy) || 1, k = Math.min(1, j / 60); a.ke({ lx: dx / j * 5 * k, ly: dy / j * 6 * k }); }
  melirik = setTimeout(() => { for (const a of ada) { const p = POSE[a.nama()]; a.ke({ lx: p.lx, ly: p.ly }); } }, 1400);
};
for (const n of ['pointerdown', 'pointermove']) addEventListener(n, e => lirik(e.clientX, e.clientY), { passive: true });
const buatMaskot = () => {
  const el = document.createElement('div'); el.className = 'maskot';
  const T = 'stroke="#2b2a28" stroke-linecap="round" stroke-linejoin="round"', sarung = '<g stroke="#2b2a28" stroke-width="12" stroke-linecap="round"><path d="M0 0-9-13M0 0V-17M0 0 9-13M0 0 14-1"/></g><circle r="11" fill="#fffdf8" ' + T + ' stroke-width="3"/><g stroke="#fffdf8" stroke-width="6.5" stroke-linecap="round"><path d="M0 0-9-13M0 0V-17M0 0 9-13M0 0 14-1"/></g><path d="M-5 6v-4M1 7v-4" ' + T + ' stroke-width="2"/>';
  const sepatu = '<path d="M-10-7H4q3 7 12 8 7 2 7 9H-11q-3-8 1-17Z" fill="#e9826b" ' + T + ' stroke-width="3"/><path d="M-12 7H23" stroke="#fffdf8" stroke-width="4" stroke-linecap="round"/><path d="M-13 10H23" ' + T + ' stroke-width="3"/>';
  const bel = r => `<g transform="rotate(${r}) translate(0-65)"><path d="M0 4V-6" ${T} stroke-width="5"/><path d="M-21-4A21 18 0 0 1 21-4Z" fill="#f0b750" ${T} stroke-width="3.5"/><path d="M-12-9q2-7 8-9" stroke="#fff3cf" stroke-width="3" stroke-linecap="round" fill="none"/></g>`;
  const garis = Array.from({ length: 12 }, (_, i) => `<path d="M0-${i % 3 ? 46 : 43}V-49" transform="rotate(${i * 30})"/>`).join('');
  const mata = x => `<g transform="translate(${x}-15)"><g class="kedip"><ellipse data-m rx="13" ry="19" fill="#fffdf8" ${T} stroke-width="3"/><g data-p><ellipse data-pi rx="7" ry="11" fill="#2b2a28"/><path data-pc d="M0 0 9-9 10 1Z" fill="#fffdf8"/></g></g></g>`;
  el.innerHTML = `<svg viewBox="-125-138 250 262" aria-hidden="true"><ellipse data-bayang cx="0" cy="116" rx="52" ry="6" fill="#2b2a28" opacity=".13"/>
    <g data-kaki stroke="var(--anggota)" stroke-linecap="round" stroke-linejoin="round" stroke-width="7" fill="none"><path data-k1/><path data-k2/></g><g transform="translate(-21 106) scale(-1 1)">${sepatu}</g><g transform="translate(21 106)">${sepatu}</g>
    <g data-badan><g class="ayun"><path data-l1 fill="none" stroke="var(--anggota)" stroke-linecap="round" stroke-linejoin="round" stroke-width="7"/><path data-l2 fill="none" stroke="var(--anggota)" stroke-linecap="round" stroke-linejoin="round" stroke-width="7"/>
      <g class="bel">${bel(-34)}${bel(34)}<path d="M0-62V-82" stroke="var(--anggota)" stroke-linecap="round" stroke-linejoin="round" stroke-width="4"/><circle cy="-85" r="6" fill="#e9826b" ${T} stroke-width="3"/></g>
      <circle r="65" fill="#e9826b" ${T} stroke-width="3.5"/><path d="M-50-28A57 57 0 0 1-22-52" stroke="#ffc4b2" stroke-width="5" stroke-linecap="round" fill="none"/><circle r="53" fill="#fff5de" ${T} stroke-width="3"/>
      <g stroke="#c9a56f" stroke-width="3" stroke-linecap="round">${garis}</g><g stroke="#e2bd86" stroke-linecap="round"><path data-jam d="M0 3V-21" stroke-width="6"/><path data-menit d="M0 3V-38" stroke-width="4"/></g>
      <g fill="#ffb193" opacity=".75"><ellipse cx="-36" cy="14" rx="8" ry="5"/><ellipse cx="36" cy="14" rx="8" ry="5"/></g>${mata(-19)}${mata(19)}<circle cy="6" r="5" fill="#e9826b" ${T} stroke-width="2.5"/>
      <path data-mulut fill="#8c3326" ${T} stroke-width="3.4"/><g data-barbel><path data-palang stroke="var(--garis-g)" stroke-width="5" stroke-linecap="round"/><g data-b1 fill="#8f9b86" ${T} stroke-width="3"><rect x="-8" y="-20" width="14" height="40" rx="5"/></g><g data-b2 fill="#8f9b86" ${T} stroke-width="3"><rect x="-6" y="-20" width="14" height="40" rx="5"/></g></g>
      <g data-t1>${sarung}</g><g data-t2><g class="lambai">${sarung}</g></g></g></g></svg>`;
  const q = s => el.querySelector('[data-' + s + ']'), qa = s => el.querySelectorAll('[data-' + s + ']'), f = n => Math.round(n * 10) / 10;
  const now = { ...POSE.biasa, jam: 0, menit: 0 }, tuju = { ...now }, v = {}; let jalan = 0, akhir = 0, nama = '';
  const at = (e, k, x) => e.setAttribute(k, x);
  const gambar = () => {
    const p = now, m = Math.max(.05, p.m);
    at(q('badan'), 'transform', `translate(0 ${f(p.y)}) rotate(${f(p.r)})`); at(q('bayang'), 'rx', f(Math.max(30, 52 + p.y * .8)));
    at(q('k1'), 'd', `M-19 ${f(58 + p.y)}Q-24 ${f(82 + p.y / 2)}-21 101`); at(q('k2'), 'd', `M19 ${f(58 + p.y)}Q24 ${f(82 + p.y / 2)} 21 101`);
    for (const e of qa('m')) at(e, 'ry', f(19 * m)); for (const e of qa('pi')) at(e, 'ry', f(11 * m)); for (const e of qa('pc')) at(e, 'transform', `scale(1 ${f(m)})`);
    for (const e of qa('p')) { at(e, 'transform', `translate(${f(p.lx)} ${f(p.ly * m)})`); at(e, 'opacity', m < .25 ? 0 : 1); }
    const y = 27 - p.s * 4, k = y + p.s * 13, b = Math.max(0, p.b); at(q('mulut'), 'd', `M-15 ${f(y)}Q0 ${f(k)} 15 ${f(y)}Q0 ${f(k + b * 27)}-15 ${f(y)}Z`);
    for (const [n, g, sx, x, yy, d] of [['l1', 't1', -61, p.ax, p.ay, -1], ['l2', 't2', 61, p.bx, p.by, 1]]) {
      at(q(n), 'd', `M${sx} 10Q${f((sx + x) / 2 + d * 20)} ${f((10 + yy) / 2 + 16)} ${f(x)} ${f(yy)}`);
      const sudut = Math.max(-1, Math.min(1, (yy + 8) / 50)); at(q(g), 'transform', `translate(${f(x)} ${f(yy)}) scale(${d} 1) rotate(${f(75 + sudut * 85)}) `);
    }
    at(q('barbel'), 'opacity', f(Math.max(0, Math.min(1, p.br)))); const by = (p.ay + p.by) / 2 - 2;
    at(q('palang'), 'd', `M-98 ${f(by)}H98`); at(q('b1'), 'transform', `translate(-100 ${f(by)})`); at(q('b2'), 'transform', `translate(100 ${f(by)})`);
    at(q('jam'), 'transform', `rotate(${f(p.jam)} 0 3)`); at(q('menit'), 'transform', `rotate(${f(p.menit)} 0 3)`);
  };
  const langkah = w => {
    const dt = Math.min(.032, (w - akhir) / 1000 || .016); akhir = w; let hidup = false;
    for (const k in tuju) { v[k] = (v[k] || 0) + ((tuju[k] - now[k]) * 190 - (v[k] || 0) * 17) * dt; now[k] += v[k] * dt; if (Math.abs(tuju[k] - now[k]) > .004 || Math.abs(v[k]) > .02) hidup = true; else { now[k] = tuju[k]; v[k] = 0; } }
    gambar(); jalan = hidup ? requestAnimationFrame(langkah) : 0;
  };
  const ke = x => { Object.assign(tuju, x); if (!halus()) { Object.assign(now, tuju); gambar(); return; } if (!jalan) { akhir = performance.now(); jalan = requestAnimationFrame(langkah); } };
  const waktu = () => { const d = new Date(), mn = d.getHours() % 12 * 60 + d.getMinutes(); return { jam: mn / 2, menit: mn % 60 * 6 }; };
  const a = {
    el, ke,
    pose(n) { nama = n; el.dataset.pose = n; if (!el.dataset.siap) { el.dataset.siap = 1; Object.assign(now, POSE[n], waktu()); Object.assign(tuju, now); gambar(); } else ke(POSE[n]); return a; },
    jarum(jam, menit) { ke({ jam, menit }); },
    lompat() { v.y = -330; ke({ y: POSE[nama].y }); el.classList.remove('dering'); void el.offsetWidth; el.classList.add('dering'); }
  };
  a.nama = () => nama;
  el.addEventListener('click', () => a.lompat());
  return a;
};
