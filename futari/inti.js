// Futari: alat bersama. Dimuat paling awal sesudah ikon, gambar, dan hitung.
// Semua data ada di database artifact, jadi kode ini nggak memuat data pribadi apa pun.
//   config/umum          {orang:[{id,nama,gajian}], mulai, awal}   awal = tanggal keuangan mulai dipakai
//   kategori/{id}        {nama, ikon, urut, arsip}
//   pos/{id}             {nama, kategori, urut, arsip, numpuk, wajib, sering, anggaran:[{mulai,nominal}]}
//   transaksi/{id}       {jenis:'keluar'|'masuk', siapa, tanggal, nominal, pos|sumber, deskripsi, toko, maju, bill, dibuat}
//   rutin/{siapa}        {latihan:[{id,nama,jenis:'kali'|'waktu',target,gerakan?}], libur:[{mulai,hari:[0-6]}]}
//   olahraga/{siapa_tgl} {siapa, tanggal, selesai:{idLatihan:{nama,jenis,target}}, total, libur}
//   tema/{idAkun}       {mode, latar, warna}   pilihan tampilan tiap akun
//   jadwal/{id}          {judul, siapa, tanggal, akhir, jam, jamAkhir, ulang, tempat, catatan, dibuat}
const $ = s => document.querySelector(s);
const ik = n => { const s = document.createElement('span'); s.style.display = 'contents'; s.innerHTML = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">' + (IKON[n] || IKON.package) + '</svg>'; return s; };
// Pembuat elemen: isi selalu masuk sebagai teks, bukan HTML.
const h = (tag, prop, ...isi) => {
  const [t, ...kls] = tag.split('.'), e = document.createElement(t || 'div');
  if (kls.length) e.className = kls.join(' ');
  if (t === 'button') e.type = 'button';
  for (const [k, v] of Object.entries(prop || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'style') e.style.cssText = v;
    else if (k in e && k !== 'list') e[k] = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...isi.flat(9).filter(x => x != null && x !== false));
  return e;
};
const ingat = (k, v) => { try { if (v === undefined) return localStorage.getItem('dompet.' + k); localStorage.setItem('dompet.' + k, v); } catch { return null; } };

const SUMBER = ['Gaji', 'Bonus', 'Lainnya'];
const IKON_KAT = ['credit-card', 'house', 'utensils', 'car', 'smartphone', 'users', 'heart', 'shield-plus', 'piggy-bank', 'package'];
const LABEL = { kosong: 'Belum diisi', aman: 'Aman', tipis: 'Hampir habis', habis: 'Pas habis', lewat: 'Lewat' };
const WARNA = { tipis: 'warn', lewat: 'over' };

const S = { tab: 'home', p: null, siap: false, muat: {}, macet: '', cfg: { orang: [], mulai: 1 }, kat: [], pos: [], trx: [], pakai: new Map(), rutin: new Map(), log: new Map(), jadwal: [], f: { siapa: '', jenis: '', kat: '', cari: '' } };
let db, sample, downloads, bisaFoto = null;
const H = {}; // semua halaman: H.nama() -> isi halaman

const orang = id => S.cfg.orang.find(o => o.id === id);
const siapa = id => { const n = S.cfg.orang.findIndex(o => o.id === id); return h('span.who', { style: '--c:var(--p' + Math.max(0, n) % 2 + ')' }, orang(id)?.nama || '?'); };
const pos = id => S.pos.find(p => p.id === id);
const kat = id => S.kat.find(k => k.id === id);
const katAktif = () => S.kat.filter(k => !k.arsip);
const posDari = (k, semua) => S.pos.filter(p => p.kategori === k && (semua || !p.arsip));
const periodeAwal = () => tglValid(S.cfg.awal) ? awalPeriode(S.cfg.awal, S.cfg.mulai) : '';
const kini = () => { const p = awalPeriode(hariIni(), S.cfg.mulai), a = periodeAwal(); return a > p ? a : p; };
const stat = p => statusPos(p, S.p, S.pakai, S.cfg.mulai);
const trxDi = p => S.trx.filter(t => periodeTrx(t, S.cfg.mulai) === p);
const jumlah = (l, j) => l.reduce((a, t) => a + (t.jenis === j ? t.nominal : 0), 0);
const judulTrx = t => t.deskripsi || t.toko || (t.jenis === 'masuk' ? t.sumber : pos(t.pos)?.nama) || 'Tanpa deskripsi';

// ---------- pesan kecil & dialog ----------
let tt;
const toast = (teks, aksi, fn) => {
  $('.toast')?.remove(); clearTimeout(tt);
  const buka = [...document.querySelectorAll('dialog[open]:not([data-tutup])')].pop();
  const e = h('div.toast', { role: 'status' }, h('span', {}, teks), aksi && h('button', { onclick: () => { e.remove(); fn(); } }, aksi));
  (buka || document.body).append(e); tt = setTimeout(() => e.remove(), aksi ? 7000 : 3500);
};
const PESAN = { quota_exceeded: 'Database penuh.', revoked: 'Akses ke data dicabut. Buka ulang app-nya.', invalid_argument: 'Akun ini belum boleh nulis. Minta diundang sebagai Editor.' };
const gagal = e => toast(PESAN[e?.code] || 'Belum kesimpan. Cek internet, terus coba lagi.');
const dialog = (judul, kelas) => {
  const isi = h('div.db'), kaki = h('div.df');
  const d = h('dialog' + (kelas ? '.' + kelas : ''), { 'aria-label': judul },
    h('div.dh', {}, h('h2', {}, judul), h('button.ib', { 'aria-label': 'Tutup', onclick: () => d.close() }, ik('x'))), isi, kaki);
  d.addEventListener('close', () => d.remove());
  d.addEventListener('click', e => { if (e.target === d) d.close(); });
  document.body.append(d); d.showModal(); bukaLaci(d, kelas === 'full');
  return { d, isi, kaki };
};
const kolom = (label, el) => h('label.f', {}, h('span', {}, label), el);
const uang = (nilai, ubah, prop = {}, xl) => {
  const i = h('input', { inputMode: 'numeric', autocomplete: 'off', placeholder: '0', value: nilai ? angka(nilai) : '', ...prop });
  i.addEventListener('input', () => { const n = bacaAngka(i.value); i.value = i.value.trim() === '' ? '' : angka(n); ubah(i.value === '' ? null : n); });
  return h('div.money' + (xl ? '.xl' : ''), {}, i);
};
const segmen = (pilihan, nilai, ubah, label) => {
  const g = h('div.seg', { role: 'group', 'aria-label': label, style: '--n:' + pilihan.length + ';--i:' + Math.max(0, pilihan.findIndex(p => p[0] === nilai)) }, h('i.jempol'), pilihan.map(([v, t], i) =>
    h('button', { 'aria-pressed': String(v === nilai), onclick: e => { for (const b of g.querySelectorAll('button')) b.setAttribute('aria-pressed', String(b === e.currentTarget)); g.style.setProperty('--i', i); ubah(v); } }, t)));
  return g;
};
const saklar = (judul, ket, nilai, ubah) => h('label.sw', {}, h('span', {}, judul, h('small', {}, ket)), h('input', { type: 'checkbox', checked: !!nilai, onchange: e => ubah(e.target.checked) }));

const nomor = (kunci, n) => h('span', { 'data-g': 'n-' + kunci, 'data-j': 'n', 'data-v': Math.round(n) }, rp(n));
