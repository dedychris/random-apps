// Tampilan: mode terang/gelap, warna latar, dan warna utama. Kesimpan per akun di database (tema/{idAkun}),
// plus salinan di perangkat biar warnanya udah bener sejak app dibuka.
const MODE = [['terang', 'Terang'], ['gelap', 'Gelap'], ['ikut', 'Ikut HP']];
// [nama terang, nama gelap, latar terang, kartu terang, latar gelap, kartu gelap]
const LATAR = {
  putih: ['Putih', 'Hitam', '#ffffff', '#f4f4f2', '#111111', '#202020'], abu: ['Abu', 'Abu', '#efefed', '#ffffff', '#1c1c1e', '#2b2b2e'],
  krem: ['Krem', 'Krem', '#fbf4e4', '#fffdf8', '#1d1b14', '#2b2820'], pink: ['Pink', 'Pink', '#fdeceb', '#ffffff', '#20151a', '#302127'],
  hijau: ['Hijau', 'Hijau', '#eaf2e4', '#ffffff', '#131b15', '#1f2a22'], biru: ['Biru', 'Biru', '#e6f0f7', '#ffffff', '#111920', '#1d2831'], ungu: ['Ungu', 'Ungu', '#efebfc', '#ffffff', '#181522', '#262133']
};
// [nama, warna, warna tulisan di atasnya]
const UTAMA = { kuning: ['Kuning', '#ffbb2e', '#241b06'], jingga: ['Jingga', '#ff9f5f', '#2a1303'], pink: ['Pink', '#ff9fb2', '#330b14'], hijau: ['Hijau', '#a9c95c', '#1a2406'], biru: ['Biru', '#8bc3ec', '#07202f'], ungu: ['Ungu', '#bda9fb', '#1a0f3a'] };
const tema = { mode: 'terang', latar: 'putih', warna: 'kuning' };
const pakaiTema = x => {
  for (const [k, ada] of [['mode', m => MODE.some(y => y[0] === m)], ['latar', m => Object.hasOwn(LATAR, m)], ['warna', m => Object.hasOwn(UTAMA, m)]]) if (typeof x?.[k] === 'string' && ada(x[k])) tema[k] = x[k];
  const r = document.documentElement, l = LATAR[tema.latar], u = UTAMA[tema.warna];
  r.dataset.tema = tema.mode;
  for (const [k, v] of Object.entries({ '--bg': `light-dark(${l[2]},${l[4]})`, '--card': `light-dark(${l[3]},${l[5]})`, '--fill': u[1], '--onfill': u[2] })) r.style.setProperty(k, v);
};
const gelap = () => tema.mode === 'gelap' || tema.mode === 'ikut' && matchMedia('(prefers-color-scheme: dark)').matches;
let akunIni = '', simpanNanti, temaDiubah = false;
const simpanTema = () => {
  temaDiubah = true; ingat('tema', JSON.stringify(tema)); clearTimeout(simpanNanti);
  // Ditunda sebentar biar nyoba-nyoba warna nggak nulis berkali-kali.
  if (akunIni && db) simpanNanti = setTimeout(() => db.doc('tema/' + akunIni).set({ ...tema }).catch(gagal), 600);
};
const muatTema = async user => {
  try { akunIni = String(await user?.id?.() || '').replace(/[^\w-]/g, '_'); if (!akunIni) return; const s = await db.doc('tema/' + akunIni).get(); if (s.exists && !temaDiubah) { pakaiTema(s.data()); ingat('tema', JSON.stringify(tema)); } } catch {}
};
try { pakaiTema(JSON.parse(ingat('tema'))); } catch { pakaiTema(); }

const aturTampilan = () => {
  const wadah = h('div.f.tampilan');
  const pilihan = (kunci, judul, daftar) => h('div.f', {}, h('span', {}, judul), h('div.warna', { role: 'group', 'aria-label': judul }, daftar.map(([k, nama, latar, isi]) =>
    h('button', { id: 'w-' + kunci + '-' + k, 'aria-pressed': String(tema[kunci] === k), onclick: () => ganti({ [kunci]: k }) }, h('i', { style: 'background:' + latar }, isi && h('i', { style: 'background:' + isi }), tema[kunci] === k && ik('check')), nama))));
  const ganti = x => { const f = document.activeElement?.id; pakaiTema(x); simpanTema(); gambar(); if (f) document.getElementById(f)?.focus({ preventScroll: true }); };
  const gambar = () => wadah.replaceChildren(
    segmen(MODE, tema.mode, m => ganti({ mode: m }), 'Mode'),
    pilihan('latar', 'Warna latar', Object.entries(LATAR).map(([k, l]) => [k, l[gelap() ? 1 : 0], `light-dark(${l[2]},${l[5]})`])),
    pilihan('warna', 'Warna utama', Object.entries(UTAMA).map(([k, u]) => [k, u[0], u[1]])),
    h('p.sub', {}, 'Langsung kesimpan, dan cuma ngubah tampilan di akun lu.'));
  gambar(); return wadah;
};
