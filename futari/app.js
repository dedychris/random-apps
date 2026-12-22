// Futari: halaman depan, menu bawah, dan sambungan ke database. Dimuat paling akhir.
const pilihanDepan = (warna, ikon, judul, ket, fn) => h('button.pil.' + warna, { onclick: fn }, h('span.bulat', {}, ik(ikon)), h('span.g', {}, h('span.t', { style: 'display:block' }, judul), h('span.sub', {}, ket)), ik('chevron-right'));
H.home = () => {
  const jam = new Date().getHours(), salam = jam < 11 ? 'Pagi' : jam < 15 ? 'Siang' : jam < 18 ? 'Sore' : 'Malam', kini = hariIni();
  S.wo = null; const u = ringkasUang(), o = orangWorkout(), ada = punyaRutin(o), s = ada ? hariO(o, kini) : null, st = ada ? streakO(o) : 0;
  const waktu = ada && S.rutin.get(o).latihan.filter(l => !logDi(o, kini)?.selesai?.[l.id]);
  const lanjut = waktu && waktu.find(l => l.jenis === 'waktu'), dekat = terdekat(kini, 4, 45), nominal = u.masuk ? u.sisa : u.keluar;
  return [
    h('section.depan', {},
      h('div.atas', {}, h('span.logo', {}, 'futari'), h('claude-share', {}), h('button.ib', { 'aria-label': 'Pengaturan', onclick: pengaturan }, ik('settings'))),
      h('h1', {}, salam + ', ' + S.cfg.orang.map(x => x.nama).join(' & ')), h('p.sub', {}, tulisTglPanjang(kini)),
      h('p.hand', {}, !s ? 'Pelan-pelan aja, berdua.' : s.kelar ? 'Workout kelar, mantap!' : s.libur ? 'Hari ini santai dulu.' : s.selesai ? 'Tinggal ' + (s.total - s.selesai) + ' latihan lagi.' : 'Yuk, gerak dikit hari ini.'),
      h('div.taman', { innerHTML: PEMANDANGAN }, maskot('utama', S.sapa ? 'sapa' : !s ? 'biasa' : s.kelar ? 'girang' : s.libur ? 'tidur' : 'biasa').el)),
    h('div.g2.ubin.menyatu', {},
      h('button.peach.vuang', { onclick: () => pindah('ringkasan') }, h('span.lb', {}, ik('wallet'), 'Uang'), h('span.sub', {}, (u.masuk ? 'Sisa ' : 'Kepake ') + namaPeriode(u.p, S.cfg.mulai)), h('b', { style: nominal >= 1e8 || nominal <= -1e7 ? 'font-size:17px' : null }, nomor('uang', nominal)),
        u.masuk ? batang(u.keluar / u.masuk * 100, u.sisa < 0 ? 'lewat' : 'aman', 'uang') : h('span.sub', {}, 'Pemasukan belum dicatat')),
      h('button.sage.vworkout', { onclick: () => { S.wt = null; pindah('workout'); } }, h('span.lb', {}, ik('dumbbell'), 'Workout'), s ? [S.cfg.orang.filter(x => punyaRutin(x.id)).map(x => { const y = hariO(x.id, kini); return h('span.dua', {}, siapa(x.id), h('b', {}, y.libur && !y.selesai ? 'Libur' : y.selesai + '/' + y.total)); }), h('span.sub', { style: 'margin-top:auto' }, st ? st + ' hari streak' : 'Streak mulai hari ini')] : h('span.sub', {}, 'Belum ada latihan'))),
    h('div.head', {}, h('h2', {}, 'Jadwal terdekat'), h('button.link', { onclick: () => { S.kt = S.kb = null; pindah('kalender'); } }, 'Kalender')),
    dekat.length ? h('div.card.rows', {}, dekat.map(([j, t]) => barisJadwal(j, t))) : h('div.card.sub', {}, 'Belum ada jadwal sampai sebulan ke depan.'),
    h('div.head', {}, h('h2', {}, 'Mau ngapain?')),
    h('div.stack', {},
      pilihanDepan('sand', 'camera', 'Catat pengeluaran', 'Isi manual atau foto bill', () => bukaForm(formBaru())),
      lanjut && !s.libur && pilihanDepan('lilac', 'timer', 'Mulai ' + lanjut.nama.toLowerCase(), 'Timer ' + durasi(lanjut.target), () => bukaTimer(o, kini, lanjut)),
      pilihanDepan('blue', 'calendar-days', 'Tambah jadwal', 'Buat berdua atau sendiri', () => editJadwal(null, kini)))
  ];
};

const MENU = [['home', 'house', 'Beranda'], ['ringkasan', 'wallet', 'Uang'], ['+'], ['workout', 'dumbbell', 'Workout'], ['kalender', 'calendar-days', 'Kalender']];
const segar = masuk => {
  if (!S.siap) return;
  S.p ||= kini();
  const fokus = document.activeElement?.closest?.('#app') ? document.activeElement.id : '', dulu = masuk ? null : potret();
  $('#app').replaceChildren(...H[S.tab]().flat(9).filter(Boolean));
  if (fokus) document.getElementById(fokus)?.focus({ preventScroll: true });
  if (S.macet) $('#app').prepend(h('div.note.w', { style: 'margin-bottom:14px' }, S.macet));
  gambarMenu(); geserSegmen(); hidupkan(masuk); if (dulu) luncurkan(dulu);
};
// Menunya dipasang sekali terus cuma diubah, biar penandanya bisa meluncur.
const gambarMenu = () => {
  const nav = $('#nav'), buka = UANG.some(u => u[0] === S.tab) ? 'ringkasan' : S.tab, kal = S.tab === 'kalender';
  if (nav.hidden) {
    nav.hidden = false;
    nav.replaceChildren(h('div', {}, h('i.tanda'), MENU.map(([t, i, n]) => t === '+' ? h('button.add', { onclick: () => S.tab === 'kalender' ? editJadwal(null, S.kt) : bukaForm(formBaru()) }, h('span', {}, ik('plus')), h('b', {}, 'Catat'))
      : h('button', { 'data-tab': t, onclick: () => { if (t === 'workout') S.wt = null; if (t === 'kalender') S.kt = S.kb = null; pindah(t); } }, ik(i), n))));
  }
  nav.firstChild.style.setProperty('--i', MENU.findIndex(x => x[0] === buka)); nav.querySelector('.add b').textContent = kal ? 'Jadwal' : 'Catat';
  for (const b of nav.querySelectorAll('[data-tab]')) if (b.dataset.tab === buka) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
};
const pindah = t => {
  const a = UANG.findIndex(u => u[0] === S.tab), b = UANG.findIndex(u => u[0] === t), dari = S.tab; S.tab = t;
  // Antar bagian Uang cukup geser. Antar halaman: kartu dan maskotnya berubah bentuk jadi yang baru.
  if (a >= 0 && b >= 0) { segar(); scrollTo(0, 0); geserMasuk('#app > :not(header,#subuang)', Math.sign(b - a)); return; }
  const no = x => MENU.findIndex(m => m[0] === (UANG.some(u => u[0] === x) ? 'ringkasan' : x)), arah = no(t) < no(dari) ? -1 : 1;
  document.documentElement.style.setProperty('--arah', arah);
  lewatTransisi(() => { segar(true); scrollTo(0, 0); munculkan(arah); });
};
// Data baru masuk (dari HP ini atau HP satunya). Di Riwayat cuma daftarnya yang diganti, biar kotak cari nggak kehilangan fokus.
let antre;
const dataMasuk = () => { cancelAnimationFrame(antre); antre = requestAnimationFrame(() => { if (!S.siap) return; if (S.tab === 'riwayat' && $('#daftar')) H.riwayat.segar(); else segar(); }); };

const layar = (judul, teks, putar) => $('#app').replaceChildren(h('div.empty', { style: 'padding-top:24vh' }, h('div', { style: 'max-width:170px;margin:0 auto 8px' }, maskot('utama', putar ? 'sapa' : 'bingung').el), putar && h('span.spin', { style: 'display:inline-block;margin-bottom:8px' }), h('b', {}, judul), teks));

const mulai = async bekal => {
  layar('Lagi buka Futari', 'Sebentar ya.', true);
  const pakai = n => window.claude?.use ? window.claude.use(n).catch(() => null) : null;
  db = await pakai('db');
  if (!db) return layar('Datanya nggak kebuka', 'Buka app ini lewat Claude dan pastiin udah login.');
  const user = await pakai('user');
  if (user && await user.canEdit() === false) return layar('Belum punya akses', 'Minta yang punya app ini ngundang lu sebagai Editor.');
  pakai('downloads')?.then(d => { downloads = d; });
  pakai('sample')?.then(async s => { sample = s; bisaFoto = s ? (await s.limits().catch(() => null))?.images || null : null; });

  const BUTUH = ['cfg', 'kat', 'pos', 'trx', 'rutin', 'log', 'jadwal'];
  const jam = setTimeout(() => { S.macet = 'Belum nyambung ke database. Data di layar mungkin belum yang terbaru.'; if (S.siap) segar(); else layar('Masih nyoba nyambung', 'Cek internet lu. App ini kebuka sendiri begitu nyambung.', true); }, 10000);
  const simak = (nama, ref, terima) => ref.onSnapshot(s => {
    terima(s);
    if (!s.metadata?.fromCache) S.muat[nama] = 2; else S.muat[nama] ||= 1;
    const v = BUTUH.map(k => S.muat[k] || 0);
    if (v.every(x => x === 2)) { clearTimeout(jam); if (S.macet) { S.macet = ''; if (S.siap) segar(); } }
    if (!S.siap && v.every(Boolean)) { S.siap = true; if (bekal?.tab in H) S.tab = bekal.tab; S.sapa = true; if (bekal?.F) { segar(true); bukaForm(bekal.F); } else lewatTransisi(() => { segar(true); munculkan(); }); setTimeout(() => { S.sapa = false; if (S.tab === 'home') segar(); }, 2600); } else dataMasuk();
  }, e => { clearTimeout(jam); S.macet = PESAN[e?.code] || 'Sambungan ke database putus. Buka ulang app-nya.'; if (S.siap) segar(); else layar('Datanya nggak kebuka', S.macet); });
  const isi = s => s.docs.map(d => ({ ...d.data(), id: d.id })), peta = s => new Map(s.docs.map(d => [d.id, d.data()]));
  const urut = (a, b) => (a.urut || 0) - (b.urut || 0) || (a.nama < b.nama ? -1 : 1);
  const hitung = () => { S.pakai = hitungPakai(S.trx, S.cfg.mulai); };
  simak('cfg', db.doc('config/umum'), s => { S.cfg = { orang: [{ id: 'a', nama: 'Orang 1', gajian: 1 }, { id: 'b', nama: 'Orang 2', gajian: 1 }], mulai: 1, ...(s.data() || {}) }; hitung(); });
  simak('kat', db.collection('kategori'), s => { S.kat = isi(s).sort(urut); });
  simak('pos', db.collection('pos'), s => { S.pos = isi(s).sort(urut); });
  simak('trx', db.collection('transaksi'), s => { S.trx = isi(s).filter(t => tglValid(t.tanggal) && t.nominal > 0).sort((a, b) => a.tanggal < b.tanggal ? 1 : a.tanggal > b.tanggal ? -1 : (b.dibuat || 0) - (a.dibuat || 0)); hitung(); });
  simak('rutin', db.collection('rutin'), s => { S.rutin = peta(s); });
  simak('log', db.collection('olahraga'), s => terimaLog(peta(s)));
  simak('jadwal', db.collection('jadwal'), s => { S.jadwal = isi(s).filter(j => tglValid(j.tanggal) && j.judul); });
  // Lewat tengah malam: semuanya pindah ke hari baru pas app dibuka lagi.
  let hr = hariIni(); document.addEventListener('visibilitychange', () => { if (!document.hidden && hr !== hariIni()) { if (S.wt === hr) S.wt = null; if (S.kt === hr) S.kt = S.kb = null; hr = hariIni(); dataMasuk(); } });
};
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ tab: S.tab, F: F && JSON.parse(JSON.stringify(F)) }));
if (hot?.ready) hot.ready(mulai); else mulai(hot?.data);
