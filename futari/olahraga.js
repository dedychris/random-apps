// Bagian workout: checklist harian, timer, streak, dan pengaturan latihan per orang.
const NAMA_HARI = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'], NOMOR_HARI = [1, 2, 3, 4, 5, 6, 0];
const GERAKAN = ['Cat-cow', 'Downward dog', 'Cobra pose', "Child's pose", 'Low lunge kanan', 'Low lunge kiri', 'Duduk cium lutut', 'Butterfly', 'Putar badan kanan', 'Putar badan kiri'];
const LATIHAN_AWAL = [['Push up', 'kali', 25], ['Sit up', 'kali', 25], ['Squat', 'kali', 25], ['Plank', 'waktu', 30], ['Stretching', 'waktu', 1200, GERAKAN]];
const idBaru = () => Math.random().toString(36).slice(2, 10);
const targetTeks = l => l.jenis === 'waktu' ? durasi(l.target) : l.target + ' kali';
const punyaRutin = o => !!S.rutin.get(o)?.latihan?.length;
// Orang yang dibuka di Workout. Yang diingat HP ini cuma yang terakhir nyentang, bukan yang terakhir dilihat.
const orangWorkout = () => { const i = S.wo || ingat('workout'); return orang(i) ? i : (S.cfg.orang.find(o => punyaRutin(o.id)) || S.cfg.orang[0])?.id; };
const idLog = (o, t) => o + '_' + t;
const logDi = (o, t) => S.log.get(idLog(o, t));
const hariO = (o, t) => hariWorkout(S.rutin.get(o), logDi(o, t), t, hariIni());
const streakO = o => streak(S.rutin.get(o), t => logDi(o, t), hariIni());

// Centang langsung kelihatan, terus disimpan berurutan: satu tulisan per dokumen, selalu isi yang paling baru.
const tulis = new Map(); let logDb = new Map();
const terimaLog = m => { logDb = m; const baru = new Map(m); for (const id of tulis.keys()) if (S.log.has(id)) baru.set(id, S.log.get(id)); S.log = baru; };
const simpanLog = async id => {
  if (tulis.has(id)) { tulis.set(id, true); return; }
  tulis.set(id, true);
  try { while (tulis.get(id)) { tulis.set(id, false); await db.doc('olahraga/' + id).set(S.log.get(id)); } }
  catch (e) { if (logDb.has(id)) S.log.set(id, logDb.get(id)); else S.log.delete(id); gagal(e); segar(); }
  finally { tulis.delete(id); }
};
const ubahLog = (o, t, fn) => {
  const id = idLog(o, t), n = S.rutin.get(o)?.latihan?.length || 0, lama = S.log.get(id), x = { siapa: o, tanggal: t, libur: false, ...lama, selesai: { ...lama?.selesai } };
  fn(x); x.total = t === hariIni() ? n : lama?.total || n;
  ingat('workout', o); S.log.set(id, x); segar(); return simpanLog(id);
};
const centang = (o, t, l, nyala) => ubahLog(o, t, x => { if (nyala ?? !x.selesai[l.id]) x.selesai[l.id] = { nama: l.nama, jenis: l.jenis, target: l.target }; else delete x.selesai[l.id]; });

const cincin = (persen, isi, kunci) => {
  const v = Math.max(0, Math.min(100, persen)), s = h('div.ring', {}, h('div', {}, isi));
  s.insertAdjacentHTML('afterbegin', '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44"/><circle class="isi" cx="50" cy="50" r="44" data-g="r-' + kunci + '" data-j="r" data-v="' + v + '" stroke-dasharray="' + LINGKAR + '" stroke-dashoffset="' + LINGKAR * (1 - v / 100) + '"' + (v > 0 ? '' : ' style="stroke:none"') + '/></svg>');
  return s;
};
// Centang kegambar, tulisannya kecoret, maskotnya lompat. Kalau semua kelar, ada kertas warna-warni.
const tandai = (o, t, l, nyala) => {
  const dulu = hariO(o, t).kelar, p = centang(o, t, l, nyala), ok = !!logDi(o, t)?.selesai?.[l.id], b = document.getElementById('cek-' + l.id), m = maskot('utama', S.tab === 'workout' && maskot.apa ? maskot.apa() : 'biasa');
  if (b && halus()) {
    b.querySelector('.kotak').animate([{ transform: 'scale(.6)' }, { transform: 'scale(1.18)', offset: .5 }, { transform: 'none' }], { duration: 420, easing: LEMBUT });
    if (ok) { b.querySelector('.kotak path')?.animate([{ strokeDasharray: 30, strokeDashoffset: 30 }, { strokeDasharray: 30, strokeDashoffset: 0 }], { duration: 380, delay: 60, easing: LEMBUT, fill: 'backwards' }); b.querySelector('.coret').animate([{ backgroundSize: '0% 2px' }, { backgroundSize: '100% 2px' }], { duration: 380, easing: LEMBUT }); }
  }
  if (ok) { if (halus()) m.lompat(); if (!dulu && hariO(o, t).kelar) rayakan(m.el); }
  return p;
};

// ---------- timer ----------
const bukaTimer = (o, t, l) => {
  const { d, isi, kaki } = dialog(l.nama, 'full'), total = l.target * 1000, g = l.gerakan || [], per = total / (g.length || 1);
  let lewat = 0, awal = 0, jalan = false, kelar = false, jam = 0, audio, kunci, langkah = 0, judul = '', mulaiNanti;
  const kini = () => Math.min(total, lewat + (jalan ? Date.now() - awal : 0));
  const bunyi = n => { try { navigator.vibrate?.(n > 1 ? [200, 100, 200] : 150); } catch {} if (!audio) return; for (let i = 0; i < n; i++) { const s = audio.createOscillator(), v = audio.createGain(), w = audio.currentTime + i * .28; s.frequency.value = n > 1 ? 880 : 620; v.gain.setValueAtTime(.25, w); v.gain.exponentialRampToValueAtTime(.001, w + .22); s.connect(v).connect(audio.destination); s.start(w); s.stop(w + .24); } };
  const m = maskot('timer', 'biasa'), ring = cincin(100, m.el, 'timer'), garis = ring.querySelector('.isi'), waktu = h('div.waktu', { role: 'timer' }), gerak = h('h2', { 'aria-live': 'polite' }), ket = h('p.sub'), nanti = h('p.sub');
  ring.classList.add('xl'); garis.removeAttribute('data-g');
  const utama = h('button.btn.p', { id: 'tmulai', onclick: () => kelar ? d.close() : jalan ? jeda() : jalanin() });
  const lompat = h('button.btn', { onclick: () => { lewat = Math.min(total, (Math.floor(kini() / per) + 1) * per); awal = Date.now(); tik(); } }, 'Lewatin');
  const ulang = h('button.btn', { 'aria-label': 'Ulang dari awal', onclick: () => { lewat = 0; awal = Date.now(); langkah = 0; kelar = false; pasang(); gambar(); } }, ik('rotate-ccw'));
  const tulis = (e, x) => { if (e.textContent !== x) e.textContent = x; };
  // Pose ngikutin keadaan: siap, lagi nahan, makin berat menjelang akhir, kelar.
  const gaya = () => m.pose(kelar ? 'girang' : !jalan ? 'biasa' : g.length ? (langkah % 2 ? 'sapa' : 'biasa') : kini() > total * .55 ? 'berat' : 'fokus');
  const pasang = () => { cancelAnimationFrame(jam); clearInterval(mulaiNanti); if (jalan) { jam = requestAnimationFrame(ulangi); mulaiNanti = setInterval(tik, 500); } };
  const gambar = () => {
    const x = kini(), i = Math.min(g.length - 1, Math.floor(x / per)), sisa = Math.ceil((total - x) / 1000);
    garis.style.strokeDashoffset = LINGKAR * x / total; garis.style.stroke = x >= total ? 'none' : '';
    m.jarum(x / total * 360, x / total * 360 * Math.max(1, Math.round(total / 60000)));
    tulis(waktu, kelar ? 'Kelar!' : menitDetik(sisa));
    const nama = kelar ? 'Mantap, udah dicentang.' : g.length > 1 ? g[i] : '';
    if (nama !== judul) { judul = nama; gerak.textContent = nama; if (halus()) for (const e of [gerak, ket, nanti]) e.animate([{ opacity: 0, transform: 'translateX(46px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: LEMBUT }); }
    tulis(ket, kelar ? '' : g.length > 1 ? 'Gerakan ' + (i + 1) + ' dari ' + g.length + ', ' + menitDetik(Math.ceil(((i + 1) * per - x) / 1000)) + ' lagi' : 'Biarin layarnya nyala biar bunyinya kedengeran.');
    tulis(nanti, kelar || g.length < 2 ? '' : g[i + 1] ? 'Berikutnya: ' + g[i + 1] : 'Ini yang terakhir');
    tulis(utama, kelar ? 'Tutup' : jalan ? 'Jeda' : x ? 'Lanjut' : 'Mulai');
    lompat.hidden = kelar || g.length < 2; if (!kelar && m.nama() !== undefined) gaya();
  };
  const tik = () => {
    const x = kini(), i = Math.floor(x / per);
    if (x >= total && !kelar) { kelar = true; lewat = total; jalan = false; pasang(); bunyi(3); gaya(); m.lompat(); tandai(o, t, l, true); rayakan(ring); } else if (i !== langkah && !kelar) { langkah = i; if (jalan) bunyi(1); }
    gambar();
  };
  const ulangi = () => { if (!jalan) return; tik(); if (jalan) jam = requestAnimationFrame(ulangi); };
  const jalanin = () => { try { audio ||= new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch {} navigator.wakeLock?.request('screen').then(k => { kunci = k; }).catch(() => {}); awal = Date.now(); jalan = true; pasang(); gambar(); };
  const jeda = () => { lewat = kini(); jalan = false; pasang(); gambar(); };
  d.addEventListener('close', () => { jalan = false; pasang(); kunci?.release().catch(() => {}); setTimeout(() => audio?.close().catch(() => {}), 1200); });
  isi.append(h('div.timer', {}, ring, waktu, h('div', {}, gerak, ket, nanti))); kaki.append(h('div.tbtn', {}, ulang, utama, lompat)); gambar();
};

// ---------- ganti target pakai roda ----------
const gantiTarget = (o, l) => {
  const { d, isi, kaki } = dialog(l.nama), menit = l.jenis === 'waktu' && l.target >= 60 && l.target % 60 === 0, awal = menit ? l.target / 60 : l.target, satuan = l.jenis === 'kali' ? 'kali' : menit ? 'menit' : 'detik';
  const isian = Array.from({ length: satuan === 'kali' ? 200 : satuan === 'menit' ? 90 : 120 }, (_, i) => satuan === 'detik' ? (i + 1) * 5 : i + 1);
  if (!isian.includes(awal)) { isian.push(awal); isian.sort((a, b) => a - b); }
  let v = awal; const m = maskot('target', 'biasa'), b = h('button.btn.p.w', { onclick: async () => {
    const r = S.rutin.get(o), data = { ...r, latihan: r.latihan.map(x => x.id === l.id ? { ...x, target: menit ? v * 60 : v } : x) };
    b.disabled = true;
    try { await db.doc('rutin/' + o).set(data); S.rutin.set(o, data); d.close(); segar(); } catch (e) { gagal(e); b.disabled = false; }
  } });
  // Warna layar sama kata besarnya ikut berubah bareng mukanya.
  const kata = h('div.kata', { 'aria-hidden': 'true' }); let tahap = -1;
  const warnai = k => {
    d.style.setProperty('--bg', k < .5 ? `color-mix(in oklab, var(--hijau), var(--kuning) ${k * 200}%)` : `color-mix(in oklab, var(--kuning), var(--jeruk) ${(k - .5) * 200}%)`);
    const t = k < .36 ? 0 : k < .64 ? 1 : k < .9 ? 2 : 3; if (t === tahap) return;
    const arah = t > tahap ? 1 : -1, awal = tahap < 0; tahap = t; kata.textContent = ['SANTAI', 'PAS', 'BERAT', 'GANAS'][t];
    if (!awal && halus()) kata.animate([{ opacity: 0, transform: `translateX(${arah * 90}px)` }, { opacity: 1, transform: 'none' }], { duration: 420, easing: LEMBUT });
  };
  // Mukanya berubah halus dari santai ke ngos-ngosan sesuai beratnya target.
  const ubah = x => { v = x; b.textContent = 'Pakai ' + v + ' ' + satuan; const k = Math.max(0, Math.min(1, v / (awal * 2))); warnai(k); m.ke({ s: 1 - k * 1.7, b: Math.abs(k - .5) * 1.1, m: 1 - k * .5, ay: 48 - k * 20, by: 48 - k * 20, r: k * 5, ly: -1 - k * 3 }); };
  const r = roda(isian, awal, x => String(x), ubah, 'Target ' + l.nama);
  isi.append(h('div.pilihroda', {}, h('div', {}, m.el, kata), r, h('b.satuan', {}, satuan))); kaki.append(b); ubah(awal); r.pasang();
};

// ---------- atur latihan ----------
const aturLatihan = (o, contoh) => {
  const lama = S.rutin.get(o), { d, isi, kaki } = dialog('Latihan ' + (orang(o)?.nama || ''), 'full');
  const satuan = l => l.jenis === 'kali' ? 'kali' : l.target >= 60 && l.target % 60 === 0 ? 'menit' : 'detik';
  const x = (contoh || lama?.latihan || []).map(l => ({ id: contoh ? idBaru() : l.id, nama: l.nama, satuan: satuan(l), n: satuan(l) === 'menit' ? l.target / 60 : l.target, gerakan: (l.gerakan || []).join(', ') }));
  let libur = [...pakemLibur(lama, hariIni())];
  const daftar = h('div.stack');
  const gambar = () => daftar.replaceChildren(...x.map((l, i) => {
    const angkaN = h('input', { id: 'ln' + i, inputMode: 'numeric', 'aria-label': 'Target ' + l.nama, value: l.n, oninput: e => { l.n = bacaAngka(e.target.value); } });
    const geserN = k => { l.n = Math.max(1, l.n + k * (l.satuan === 'menit' ? 1 : 5)); angkaN.value = l.n; };
    return h('div.card.stack', {},
      h('div.row', { style: 'min-height:0' }, h('input.g', { id: 'lnama' + i, value: l.nama, maxLength: 40, placeholder: 'Nama latihan', 'aria-label': 'Nama latihan', oninput: e => { l.nama = e.target.value; } }), h('button.ib', { 'aria-label': 'Hapus ' + l.nama, onclick: () => { x.splice(i, 1); gambar(); } }, ik('trash-2'))),
      h('div.target', {}, h('button.ib', { 'aria-label': 'Kurangin', onclick: () => geserN(-1) }, ik('minus')), angkaN, h('button.ib', { 'aria-label': 'Tambahin', onclick: () => geserN(1) }, ik('plus')),
        h('select', { id: 'lsat' + i, 'aria-label': 'Satuan', onchange: e => { l.satuan = e.target.value; gambar(); } }, ['kali', 'detik', 'menit'].map(s => h('option', { value: s, selected: s === l.satuan }, s)))),
      l.satuan !== 'kali' && kolom('Urutan gerakan, pisahin pakai koma', h('textarea', { id: 'lger' + i, rows: 3, maxLength: 1000, value: l.gerakan, placeholder: 'Boleh kosong', oninput: e => { l.gerakan = e.target.value; } })));
  }), h('button.btn.o.w', { onclick: () => { x.push({ id: idBaru(), nama: '', satuan: 'kali', n: 10, gerakan: '' }); gambar(); $('#lnama' + (x.length - 1)).focus(); } }, ik('plus'), 'Tambah latihan'));
  gambar();
  const hari = h('div.hari', { role: 'group', 'aria-label': 'Hari libur' }, NOMOR_HARI.map((n, i) => h('button.chip', { 'aria-pressed': String(libur.includes(n)), onclick: e => { libur = libur.includes(n) ? libur.filter(k => k !== n) : [...libur, n]; e.currentTarget.setAttribute('aria-pressed', String(libur.includes(n))); } }, NAMA_HARI[i])));
  const b = h('button.btn.p.w', { onclick: async () => {
    if (x.some(l => !l.nama.trim())) return toast('Ada latihan yang belum dikasih nama.');
    if (x.some(l => !l.n)) return toast('Targetnya belum diisi.');
    const latihan = x.map(l => { const ger = l.satuan === 'kali' ? [] : l.gerakan.split(/[,\n]/).map(s => s.trim()).filter(Boolean).slice(0, 40); return { id: l.id, nama: l.nama.trim(), jenis: l.satuan === 'kali' ? 'kali' : 'waktu', target: Math.min(l.satuan === 'menit' ? l.n * 60 : l.n, 36000), ...(ger.length ? { gerakan: ger } : {}) }; });
    const t = hariIni(), sama = [...libur].sort().join() === [...pakemLibur(lama, t)].sort().join();
    const data = { latihan, libur: sama ? lama?.libur || [] : [...(lama?.libur || []).filter(l => l.mulai < t), { mulai: t, hari: libur }] };
    b.disabled = true;
    try {
      await db.doc('rutin/' + o).set(data); S.rutin.set(o, data);
      if (logDi(o, t)) ubahLog(o, t, y => { for (const k of Object.keys(y.selesai)) if (!latihan.some(l => l.id === k)) delete y.selesai[k]; });
      d.close(); toast('Latihan kesimpan'); segar();
    } catch (e) { gagal(e); b.disabled = false; }
  } }, 'Simpan');
  isi.append(daftar, h('div.f', {}, h('span', {}, 'Hari libur tiap minggu'), hari, h('p.sub', {}, 'Berlaku mulai hari ini. Libur nggak mutusin streak.')));
  kaki.append(b);
};

// ---------- halaman ----------
H.workout = () => {
  const o = orangWorkout(), rutin = S.rutin.get(o), nama = orang(o)?.nama || '', kini = hariIni();
  const pilih = S.cfg.orang.length > 1 && segmen(S.cfg.orang.map(p => [p.id, siapa(p.id)]), o, v => { const arah = S.cfg.orang.findIndex(p => p.id === v) - S.cfg.orang.findIndex(p => p.id === o); S.wo = v; S.wt = null; segar(); geserMasuk('#app > :not(header,.seg)', arah); }, 'Workout siapa');
  if (!punyaRutin(o)) {
    const lain = S.cfg.orang.find(p => p.id !== o && punyaRutin(p.id));
    return [kepala('Workout'), pilih, h('div.kosong', {}, h('div.tempat', {}, maskot('utama', 'bingung').el), h('h2', {}, nama + ' belum punya latihan'), h('p.sub', {}, 'Nggak wajib kok. Kalau mau ikutan, tinggal pilih.'),
      h('div.stack', { style: 'margin-top:16px' }, h('button.btn.p.w', { onclick: () => aturLatihan(o, lain ? S.rutin.get(lain.id).latihan : LATIHAN_AWAL.map(([nama, jenis, target, gerakan]) => ({ nama, jenis, target, gerakan }))) }, lain ? 'Samain kayak ' + lain.nama : 'Pakai contoh latihan'), h('button.btn.o.w', { onclick: () => aturLatihan(o) }, 'Bikin sendiri')))];
  }
  S.wt ||= kini; if (S.wt > kini) S.wt = kini;
  const t = S.wt, s = hariO(o, t), log = logDi(o, t), ini = t === kini, senin = geser(t, -((tgl(t).getDay() + 6) % 7));
  const minggu = Array.from({ length: 7 }, (_, i) => geser(senin, i)).map(x => [x, hariO(o, x)]);
  const bulan = [...S.log.values()].filter(l => l.siapa === o && l.tanggal.slice(0, 7) === kini.slice(0, 7) && hariO(o, l.tanggal).kelar).length;
  maskot.apa = () => { const x = hariO(orangWorkout(), S.wt || hariIni()); return x.kelar ? 'angkat' : x.libur ? 'tidur' : x.selesai ? 'sapa' : 'biasa'; };
  return [
    kepala('Workout', null, h('button.ib', { 'aria-label': 'Atur latihan', onclick: () => aturLatihan(o) }, ik('settings'))), pilih,
    h('section.card.prog.menyatu.vworkout', {},
      h('div', {}, h('h2', {}, ini ? 'Hari ini' : tulisTglPanjang(t).replace(/ \d+$/, '')), h('p.hand', {}, s.kelar ? 'Kelar semua, keren!' : s.libur ? 'Libur dulu, santai.' : s.selesai ? 'Dikit lagi, gas!' : ini ? 'Yuk, mulai dari satu.' : 'Belum ada yang dicentang.')),
      cincin(s.persen, [h('b', {}, s.libur && !s.selesai ? 'Libur' : Math.round(s.persen) + '%'), h('span', {}, s.selesai + ' dari ' + s.total)], 'hari'),
      h('div.tempat', {}, maskot('utama', maskot.apa()).el)),
    h('div.stat', {}, h('div.peach', {}, h('b', {}, streakO(o)), 'hari streak'), h('div.sage', {}, h('b', {}, minggu.filter(([, x]) => x.kelar).length + '/7'), 'minggu ini'), h('div.lilac', {}, h('b', {}, bulan), 'hari bulan ini')),
    h('div.head', {}, h('h2', {}, 'Checklist'), (ini || log?.libur) && !s.kelar && h('button.link', { onclick: () => ubahLog(o, t, x => { x.libur = !x.libur; }) }, ik('moon'), log?.libur ? 'Batal libur' : 'Libur hari ini')),
    h('div.stack', {}, rutin.latihan.map((l, i) => {
      const ok = !!log?.selesai?.[l.id];
      return h('div.lat.' + ['sage', 'peach', 'lilac', 'blue', 'sand'][i % 5], { 'data-k': 'l-' + l.id },
        h('button.cek', { id: 'cek-' + l.id, role: 'checkbox', 'aria-checked': String(ok), 'aria-label': l.nama + ', ' + targetTeks(l), onclick: () => tandai(o, t, l) },
          h('span.kotak', {}, ok && ik('check')), h('span.g', {}, h('span.t', { style: 'display:block' }, h('span.coret', {}, l.nama)), !ini && h('span.sub', {}, targetTeks(ok ? { ...l, ...log.selesai[l.id] } : l)))),
        ini && h('button.angkat', { id: 'tg-' + l.id, 'aria-label': 'Ganti target ' + l.nama + ', sekarang ' + targetTeks(l), onclick: () => gantiTarget(o, l) }, l.jenis === 'kali' ? l.target + 'x' : durasi(l.target)),
        l.jenis === 'waktu' && !ok && h('button.ib', { 'aria-label': 'Mulai timer ' + l.nama, onclick: () => bukaTimer(o, t, l) }, ik('play')));
    })),
    h('div.head', {}, h('h2', {}, 'Mingguan'), h('div.row', { style: 'width:auto;min-height:0;gap:6px' }, h('button.ib', { 'aria-label': 'Minggu sebelumnya', onclick: () => { S.wt = geser(t, -7); segar(); } }, ik('chevron-left')), h('button.ib', { 'aria-label': 'Minggu berikutnya', disabled: geser(senin, 7) > kini, onclick: () => { S.wt = geser(t, 7) > kini ? kini : geser(t, 7); segar(); } }, ik('chevron-right')))),
    h('div.card', {}, h('div.cols.tujuh', {}, minggu.map(([x, y], i) => h('button', { id: 'hr' + i, 'aria-current': x === t ? 'true' : null, disabled: x > kini, 'aria-label': tulisTglPanjang(x) + ', ' + (y.libur ? 'libur' : y.selesai + ' dari ' + y.total), title: y.selesai + ' dari ' + y.total, onclick: () => { S.wt = x; segar(); } },
      h('span', {}, x > kini ? '' : y.kelar ? ik('check') : y.libur ? ik('moon') : y.selesai ? y.selesai + '/' + y.total : ''), h('span.tabung', {}, h('i', { style: 'height:' + (x > kini ? 0 : y.persen) + '%', 'data-g': 'h-' + o + x, 'data-j': 'h', 'data-v': x > kini ? 0 : y.persen })), h('span', {}, NAMA_HARI[i])))),
      h('p.sub', { style: 'margin-top:12px' }, tulisTgl(senin) + ' sampai ' + tulisTgl(geser(senin, 6)) + '. Lupa nyentang? Tekan harinya.'))
  ];
};
