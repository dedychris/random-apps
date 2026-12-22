// Hitungan murni: tanggal, periode, anggaran. Nggak nyentuh DOM atau database.
const BULAN = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
const HARI = ['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
const p2 = n => String(n).padStart(2, '0');
const iso = d => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
const tgl = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
const hariIni = () => iso(new Date());
const geser = (s, n) => { const d = tgl(s); d.setDate(d.getDate() + n); return iso(d); };
const selisih = (a, b) => Math.round((tgl(b) - tgl(a)) / 864e5);
const tulisTgl = s => { const d = tgl(s); return d.getDate() + ' ' + BULAN[d.getMonth()]; };
const tulisTglPanjang = s => { const d = tgl(s); return HARI[d.getDay()] + ', ' + d.getDate() + ' ' + BULAN[d.getMonth()] + ' ' + d.getFullYear(); };
const tglValid = s => /^\d{4}-\d\d-\d\d$/.test(s || '') && iso(tgl(s)) === s;

// Tanggal `hari` di bulan ke-m (0-11, boleh lewat batas); 31 jatuh ke hari terakhir bulan itu.
const jepit = (y, m, hari) => iso(new Date(y, m, Math.min(hari, new Date(y, m + 1, 0).getDate()), 12));

const awalPeriode = (s, mulai) => {
  const d = tgl(s), ini = jepit(d.getFullYear(), d.getMonth(), mulai);
  return s >= ini ? ini : jepit(d.getFullYear(), d.getMonth() - 1, mulai);
};
const loncat = (p, n, mulai) => { const d = tgl(p); return jepit(d.getFullYear(), d.getMonth() + n, mulai); };
const akhirPeriode = (p, mulai) => geser(loncat(p, 1, mulai), -1);
const namaPeriode = (p, mulai) => { const d = tgl(akhirPeriode(p, mulai)); return BULAN[d.getMonth()] + ' ' + d.getFullYear(); };

// Pemasukan yang datang kecepetan ditandai `maju`, jadi dihitung ke periode berikutnya.
const periodeTrx = (t, mulai) => { const p = awalPeriode(t.tanggal, mulai); return t.maju ? loncat(p, 1, mulai) : p; };

// pos.anggaran = [{mulai: awal periode, nominal}], berlaku sampai ada entri yang lebih baru.
const anggaranDi = (pos, p) => {
  let v = null;
  for (const a of [...(pos.anggaran || [])].sort((x, y) => x.mulai < y.mulai ? -1 : 1)) if (a.mulai <= p) v = a.nominal;
  return v;
};
const ubahAnggaran = (pos, p, nominal) =>
  [...(pos.anggaran || []).filter(a => a.mulai < p), ...(nominal == null ? [{ mulai: p, nominal: null }] : [{ mulai: p, nominal }])];

// pakai = Map "pos|periode" -> total keluar
const hitungPakai = (trx, mulai) => {
  const m = new Map();
  for (const t of trx) if (t.jenis === 'keluar') { const k = t.pos + '|' + periodeTrx(t, mulai); m.set(k, (m.get(k) || 0) + t.nominal); }
  return m;
};
const statusPos = (pos, p, pakai, mulai) => {
  const terpakai = pakai.get(pos.id + '|' + p) || 0, dasar = anggaranDi(pos, p);
  let bawaan = 0;
  if (pos.numpuk && (pos.anggaran || []).length) {
    let q = pos.anggaran.map(a => a.mulai).sort()[0];
    for (let i = 0; q < p && i < 600; i++, q = loncat(q, 1, mulai)) bawaan += (anggaranDi(pos, q) || 0) - (pakai.get(pos.id + '|' + q) || 0);
  }
  const kosong = dasar == null && !bawaan, jatah = (dasar || 0) + bawaan, sisa = jatah - terpakai;
  const persen = jatah > 0 ? terpakai / jatah * 100 : terpakai > 0 ? 100 : 0;
  const status = kosong ? 'kosong' : sisa < 0 ? 'lewat' : terpakai > 0 && sisa === 0 ? 'habis' : persen >= 80 ? 'tipis' : 'aman';
  return { terpakai, dasar, bawaan, jatah, sisa, persen, status, kosong };
};

// Jadwal gajian satu orang di dalam satu periode.
const jadwalGaji = (hari, p, mulai) => {
  const d = tgl(p), akhir = akhirPeriode(p, mulai);
  for (const n of [0, 1]) { const c = jepit(d.getFullYear(), d.getMonth() + n, hari); if (c >= p && c <= akhir) return c; }
  return null;
};

const angka = n => Math.round(Math.abs(n)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const rp = n => (Math.round(n) < 0 ? '-' : '') + 'Rp ' + angka(n);
const rpSingkat = n => n >= 1e6 ? (n / 1e6).toFixed(n >= 1e7 ? 0 : 1).replace('.', ',').replace(',0', '') + ' jt' : n >= 1e3 ? Math.round(n / 1e3) + ' rb' : String(Math.round(n));
const bacaAngka = s => { const d = String(s ?? '').replace(/\D/g, ''); return d ? Math.min(Number(d), 1e12) : 0; };

if (typeof module !== 'undefined') module.exports = { iso, geser, selisih, awalPeriode, loncat, akhirPeriode, namaPeriode, periodeTrx, anggaranDi, ubahAnggaran, hitungPakai, statusPos, jadwalGaji, rp, rpSingkat, bacaAngka, tglValid };
