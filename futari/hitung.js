// Hitungan murni: tanggal, periode, anggaran, workout, kalender. Nggak nyentuh DOM atau database.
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

// ---------- workout ----------
// libur = [{mulai, hari:[0-6]}], pola yang berlaku sejak tanggal `mulai`. Ganti pola nggak ngubah hari yang udah lewat.
const pakemLibur = (rutin, t) => { let v = []; for (const l of [...(rutin?.libur || [])].sort((a, b) => a.mulai < b.mulai ? -1 : 1)) if (l.mulai <= t) v = l.hari; return v; };
const hariWorkout = (rutin, log, t, sekarang) => {
  const beres = log?.selesai || {}, latihan = rutin?.latihan || [];
  // Hari ini dihitung dari daftar terbaru, hari lain dari jumlah yang kesimpan waktu itu.
  const total = t === sekarang ? latihan.length : log?.total || latihan.length;
  const selesai = t === sekarang ? latihan.filter(l => beres[l.id]).length : Object.keys(beres).length;
  const kelar = total > 0 && selesai >= total;
  return { selesai, total, kelar, persen: total ? Math.min(100, selesai / total * 100) : 0, libur: !kelar && (!!log?.libur || pakemLibur(rutin, t).includes(tgl(t).getDay())) };
};
// Hari berturut-turut kelar. Libur dilewatin, hari ini yang belum kelar belum mutusin.
const streak = (rutin, ambil, sekarang) => {
  let n = 0;
  for (let i = 0, t = sekarang, kosong = 0; i < 3000 && kosong < 40; i++, t = geser(t, -1)) {
    const s = hariWorkout(rutin, ambil(t), t, sekarang);
    if (s.kelar) { n++; kosong = 0; } else if (s.libur) kosong++; else if (i) break;
  }
  return n;
};
const durasi = d => d >= 60 ? (d % 60 ? Math.floor(d / 60) + ' menit ' + d % 60 + ' detik' : d / 60 + ' menit') : d + ' detik';
const menitDetik = d => Math.floor(d / 60) + ':' + p2(d % 60);

// ---------- kalender ----------
const jatuh = (j, t) => {
  if (t < j.tanggal) return false;
  if (!j.ulang) return t <= (j.akhir || j.tanggal);
  if (j.ulang === 'minggu') return selisih(j.tanggal, t) % 7 === 0;
  const a = tgl(j.tanggal), b = tgl(t);
  if (j.ulang === 'tahun' && a.getMonth() !== b.getMonth()) return false;
  return jepit(b.getFullYear(), b.getMonth(), a.getDate()) === t;
};
const jadwalDi = (l, t) => l.filter(j => jatuh(j, t)).sort((a, b) => (a.jam || '') < (b.jam || '') ? -1 : (a.jam || '') > (b.jam || '') ? 1 : (a.dibuat || 0) - (b.dibuat || 0));
const petakBulan = (y, m) => { const a = iso(new Date(y, m, 1, 12)), mundur = (tgl(a).getDay() + 6) % 7, n = Math.ceil((mundur + new Date(y, m + 1, 0).getDate()) / 7) * 7; return Array.from({ length: n }, (_, i) => geser(a, i - mundur)); };
// Tautan Google Calendar yang udah keisi, dipakai buat dapet pengingat di HP.
const tautanGoogle = j => {
  const rapat = (t, jam) => t.replace(/-/g, '') + (jam ? 'T' + jam.replace(':', '') + '00' : '');
  let dari, sampai;
  if (j.jam) {
    const d = new Date(j.tanggal + 'T' + j.jam), e = j.jamAkhir ? new Date((j.akhir || j.tanggal) + 'T' + j.jamAkhir) : new Date(+d + 36e5);
    if (e <= d) e.setDate(e.getDate() + 1);
    dari = rapat(j.tanggal, j.jam); sampai = rapat(iso(e), p2(e.getHours()) + ':' + p2(e.getMinutes()));
  } else { dari = rapat(j.tanggal); sampai = rapat(geser(j.akhir || j.tanggal, 1)); }
  const u = new URLSearchParams({ action: 'TEMPLATE', text: j.judul, dates: dari + '/' + sampai });
  if (j.tempat) u.set('location', j.tempat);
  if (j.catatan) u.set('details', j.catatan);
  if (j.ulang) u.set('recur', 'RRULE:FREQ=' + { minggu: 'WEEKLY', bulan: 'MONTHLY', tahun: 'YEARLY' }[j.ulang]);
  return 'https://calendar.google.com/calendar/render?' + u;
};

if (typeof module !== 'undefined') module.exports = { iso, geser, selisih, awalPeriode, loncat, akhirPeriode, namaPeriode, periodeTrx, anggaranDi, ubahAnggaran, hitungPakai, statusPos, jadwalGaji, rp, rpSingkat, bacaAngka, tglValid, pakemLibur, hariWorkout, streak, jatuh, jadwalDi, petakBulan, tautanGoogle, durasi, menitDetik };
