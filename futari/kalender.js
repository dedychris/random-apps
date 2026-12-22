// Bagian kalender: jadwal bareng, gajian otomatis, dan tautan ke Google Calendar buat pengingat.
const ULANG = [['', 'Nggak berulang'], ['minggu', 'Tiap minggu'], ['bulan', 'Tiap bulan'], ['tahun', 'Tiap tahun']];
const BULAN_PANJANG = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const labelSiapa = id => id === 'berdua' ? h('span.who', { style: '--c:var(--p2)' }, 'Berdua') : siapa(id);
const warnaSiapa = id => id === 'berdua' ? 'var(--p2)' : 'var(--p' + Math.max(0, S.cfg.orang.findIndex(o => o.id === id)) % 2 + ')';
// Gajian ikut tampil di kalender, diambil dari Pengaturan.
const gajianDi = t => { const m = S.cfg.mulai, p = awalPeriode(t, m); return p < periodeAwal() ? [] : S.cfg.orang.filter(o => jadwalGaji(o.gajian, p, m) === t); };
const waktuTeks = j => j.jam ? j.jam.replace(':', '.') + (j.jamAkhir ? ' sampai ' + j.jamAkhir.replace(':', '.') : '') : 'Seharian';

const editJadwal = (id, tanggal) => {
  const lama = id && S.jadwal.find(j => j.id === id), { d, isi, kaki } = dialog(lama ? 'Jadwal' : 'Jadwal baru', 'full');
  const ref = id ? db.doc('jadwal/' + id) : db.collection('jadwal').doc();
  const x = lama ? { ...lama } : { judul: '', siapa: 'berdua', tanggal: tanggal || hariIni(), akhir: '', jam: '', jamAkhir: '', ulang: '', tempat: '', catatan: '' };
  let banyak = !!x.akhir && x.akhir !== x.tanggal, jam = !!x.jam;
  const bersih = () => { const { id: _, ...y } = x; return { ...y, judul: y.judul.trim(), tempat: y.tempat.trim(), catatan: y.catatan.trim(), akhir: banyak && !y.ulang ? y.akhir : '', jam: jam ? y.jam : '', jamAkhir: jam && y.jam ? y.jamAkhir : '', dibuat: y.dibuat || Date.now() }; };
  const salah = y => !y.judul ? 'Judulnya belum diisi.' : !tglValid(y.tanggal) ? 'Tanggalnya belum bener.' : y.akhir && (!tglValid(y.akhir) || y.akhir < y.tanggal) ? 'Tanggal selesainya sebelum mulai.' : jam && !y.jam ? 'Jam mulainya belum diisi.' : '';
  const google = h('a.btn.w', { target: '_blank', rel: 'noopener' }, ik('external-link'), 'Pasang di Google Calendar');
  const segarkan = () => { const y = bersih(); google.hidden = !!salah(y); if (!salah(y)) google.href = tautanGoogle(y); };
  const teks = (label, k, prop) => kolom(label, h('input', { id: 'j' + k, value: x[k], oninput: e => { x[k] = e.target.value; segarkan(); }, ...prop }));
  const gambar = () => {
    isi.replaceChildren(...[
      teks('Acara', 'judul', { maxLength: 80, placeholder: 'Contoh: makan malam ortu' }),
      h('div.f', {}, h('span', {}, 'Punya siapa'), segmen([['berdua', labelSiapa('berdua')], ...S.cfg.orang.map(o => [o.id, siapa(o.id)])], x.siapa, v => { x.siapa = v; }, 'Punya siapa')),
      h('div' + (banyak && !x.ulang ? '.g2' : ''), {}, teks(banyak && !x.ulang ? 'Mulai' : 'Tanggal', 'tanggal', { type: 'date' }), banyak && !x.ulang && teks('Selesai', 'akhir', { type: 'date' })),
      h('div.card.stack', {}, saklar('Pakai jam', 'Kalau mati, dianggap seharian.', jam, v => { jam = v; if (v && !x.jam) x.jam = '19:00'; gambar(); }),
        jam && h('div.g2', {}, teks('Jam mulai', 'jam', { type: 'time' }), teks('Jam selesai', 'jamAkhir', { type: 'time' })),
        !x.ulang && saklar('Lebih dari sehari', 'Buat liburan atau acara panjang.', banyak, v => { banyak = v; if (v && !x.akhir) x.akhir = geser(tglValid(x.tanggal) ? x.tanggal : hariIni(), 1); gambar(); })),
      kolom('Berulang', h('select', { id: 'julang', onchange: e => { x.ulang = e.target.value; gambar(); } }, ULANG.map(([v, t]) => h('option', { value: v, selected: v === x.ulang }, t)))),
      teks('Tempat', 'tempat', { maxLength: 120, placeholder: 'Boleh kosong' }),
      teks('Catatan', 'catatan', { maxLength: 500, placeholder: 'Boleh kosong' }),
      h('div.f', {}, google, h('p.sub', {}, 'Futari nggak bisa bunyi sendiri. Kalau butuh diingetin di HP, pasang juga ke Google Calendar lu.')),
      lama && h('button.btn.d', { onclick: async () => { const { id: _, ...y } = lama; try { await ref.delete(); d.close(); toast('Jadwal dihapus', 'Balikin', () => ref.set(y).catch(gagal)); } catch (e) { gagal(e); } } }, ik('trash-2'), lama.ulang ? 'Hapus semua pengulangannya' : 'Hapus jadwal')
    ].filter(Boolean)); segarkan();
  };
  const b = h('button.btn.p.w', { onclick: async () => {
    const y = bersih(), s = salah(y); if (s) return toast(s);
    b.disabled = true;
    try { await ref.set(y); S.kt = y.tanggal; S.kb = y.tanggal.slice(0, 7); d.close(); toast('Jadwal kesimpan'); segar(); } catch (e) { gagal(e); b.disabled = false; }
  } }, 'Simpan');
  kaki.append(b); gambar();
};

const barisJadwal = (j, t) => h('button.row', { 'data-k': 'j-' + j.id + (t ? 'x' : ''), onclick: () => editJadwal(j.id) }, h('span.strip', { style: 'background:' + warnaSiapa(j.siapa) }),
  h('span.g', {}, h('span.t', { style: 'display:block' }, j.judul), h('span.sub', {}, labelSiapa(j.siapa), ' · ' + (t ? (t === hariIni() ? 'Hari ini' : t === geser(hariIni(), 1) ? 'Besok' : tulisTglPanjang(t).replace(/ \d+$/, '')) + ', ' : '') + waktuTeks(j) + (j.tempat ? ' · ' + j.tempat : ''))), j.ulang ? ik('repeat') : null);
const barisGajian = (o, t) => h('div.row', {}, h('span.strip', { style: 'background:var(--ink)' }), h('span.g', {}, h('span.t', { style: 'display:block' }, 'Gajian ' + o.nama), h('span.sub', {}, (t ? tulisTglPanjang(t).replace(/ \d+$/, '') + ', ' : '') + 'jadwal dari Pengaturan')), ik('coins'));
const terdekat = (dari, n, hari) => { const r = []; for (let i = 0, t = dari; i < hari && r.length < n; i++, t = geser(t, 1)) for (const j of jadwalDi(S.jadwal, t)) if (r.length < n && !r.some(x => x[0].id === j.id)) r.push([j, t]); return r; };

H.kalender = () => {
  const kini = hariIni(); S.kt ||= kini; S.kb ||= S.kt.slice(0, 7);
  const [y, m] = S.kb.split('-').map(Number), petak = petakBulan(y, m - 1), t = S.kt, isi = jadwalDi(S.jadwal, t), gaji = gajianDi(t), dekat = terdekat(geser(kini, 1), 5, 90).filter(([j]) => !isi.includes(j));
  const maju = S.kb < kini.slice(0, 7) ? 1 : -1, ke = n => () => { const d = new Date(y, m - 1 + n, 1, 12); S.kb = iso(d).slice(0, 7); S.kt = S.kb === kini.slice(0, 7) ? kini : iso(d); segar(); geserMasuk('#petak,.kal .per > div', n); };
  return [
    kepala('Kalender', null, S.kb !== kini.slice(0, 7) && h('button.link', { onclick: () => { S.kt = kini; S.kb = null; segar(); geserMasuk('#petak,.kal .per > div', maju); } }, 'Hari ini'), mini(isi.length ? 'sapa' : 'biasa')),
    h('section.card.kal', {},
      h('div.per', {}, h('button.ib', { id: 'kprev', 'aria-label': 'Bulan sebelumnya', onclick: ke(-1) }, ik('chevron-left')), h('div', {}, h('b', {}, BULAN_PANJANG[m - 1] + ' ' + y)), h('button.ib', { id: 'knext', 'aria-label': 'Bulan berikutnya', onclick: ke(1) }, ik('chevron-right'))),
      h('div.tujuhk', { 'aria-hidden': 'true' }, NAMA_HARI.map(n => h('span', {}, n))),
      usap(h('div.tujuhk', { id: 'petak' }, petak.map(x => { const l = jadwalDi(S.jadwal, x), g = gajianDi(x);
        return h('button.tg' + (x.slice(0, 7) !== S.kb ? '.luar' : '') + (x === kini ? '.kini' : ''), { id: 'tg' + x, 'aria-pressed': String(x === t), 'aria-label': tulisTglPanjang(x) + (l.length || g.length ? ', ' + (l.length + g.length) + ' acara' : ''), onclick: () => { S.kt = x; S.kb = x.slice(0, 7); segar(); } },
          h('span', {}, tgl(x).getDate()), h('span.dots', {}, [...new Set(l.map(j => warnaSiapa(j.siapa))), ...(g.length ? ['var(--ink)'] : [])].map(c => h('i', { style: 'background:' + c })))); })), n => ke(n)()),
      h('div.legenda', {}, S.cfg.orang.map(o => siapa(o.id)), labelSiapa('berdua'), h('span.who', { style: '--c:var(--ink)' }, 'Gajian'))),
    h('div.head', {}, h('h2', {}, t === kini ? 'Hari ini' : tulisTglPanjang(t).replace(/ \d+$/, '')), h('button.link', { onclick: () => editJadwal(null, t) }, ik('plus'), 'Tambah')),
    isi.length || gaji.length ? h('div.card.rows', {}, isi.map(j => barisJadwal(j)), gaji.map(o => barisGajian(o))) : h('div.card.sub', {}, 'Kosong. Enaknya ngapain ya?'),
    dekat.length ? [h('div.head', {}, h('h2', {}, 'Berikutnya')), h('div.card.rows', {}, dekat.map(([j, x]) => barisJadwal(j, x)))] : null
  ];
};
