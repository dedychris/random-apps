// Semua gerakan: pindah halaman, angka dan batang yang ngalir, daftar yang geser, roda angka, dan kertas warna-warni.
const halus = () => !matchMedia('(prefers-reduced-motion: reduce)').matches;
const LEMBUT = 'cubic-bezier(.22,1,.36,1)', PEGAS = 'cubic-bezier(.34,1.56,.64,1)', LACI = 'cubic-bezier(.32,.72,0,1)';
let sentuh = null; addEventListener('pointerdown', e => { sentuh = [e.clientX, e.clientY]; }, true);
addEventListener('keydown', () => { sentuh = null; }, true);

// Elemen dengan data-g (kunci), data-j (jenis), data-v (nilai) bergerak dari nilai terakhir yang tampil ke nilai barunya.
const lampau = new Map();
const hidupkan = masuk => {
  for (const e of document.querySelectorAll('#app [data-g]')) {
    const { g, j } = e.dataset, v = Number(e.dataset.v), ada = lampau.has(g), dari = j === 'n' ? (ada ? lampau.get(g) : 0) : masuk ? 0 : ada ? lampau.get(g) : v;
    lampau.set(g, v); if (!halus() || dari === v) continue;
    const o = { duration: 750, easing: LEMBUT };
    if (j === 'w') e.animate([{ width: dari + '%' }, { width: v + '%' }], o);
    else if (j === 'h') e.animate([{ height: dari + '%' }, { height: v + '%' }], o);
    else if (j === 'px') e.animate([{ height: dari + 'px' }, { height: v + 'px' }], o);
    else if (j === 'r') e.animate([{ strokeDashoffset: LINGKAR * (1 - dari / 100) }, { strokeDashoffset: LINGKAR * (1 - v / 100) }], o);
    else if (j === 'n') { const akhir = e.textContent, t0 = performance.now(), jalan = t => { const k = Math.min(1, (t - t0) / 650), x = 1 - (1 - k) ** 4; if (k < 1) { e.textContent = rp(dari + (v - dari) * x); requestAnimationFrame(jalan); } else e.textContent = akhir; }; e.setAttribute('aria-label', akhir); requestAnimationFrame(jalan); }
  }
};
// Penanda pilihan di tombol segmen: meluncur dari pilihan sebelumnya walaupun halamannya digambar ulang.
const segLama = new Map();
const geserSegmen = () => { for (const g of document.querySelectorAll('#app .seg')) { const k = g.getAttribute('aria-label'), i = g.style.getPropertyValue('--i'), l = segLama.get(k); segLama.set(k, i); if (l !== undefined && l !== i && halus()) { g.style.setProperty('--i', l); void g.firstChild.offsetWidth; g.style.setProperty('--i', i); } } };
// Usap kiri/kanan. Geseran atas-bawah tetap buat scroll.
const usap = (e, fn) => { let a; e.addEventListener('touchstart', x => { a = x.touches.length === 1 ? [x.touches[0].clientX, x.touches[0].clientY] : null; }, { passive: true }); e.addEventListener('touchend', x => { if (!a) return; const dx = x.changedTouches[0].clientX - a[0], dy = x.changedTouches[0].clientY - a[1]; a = null; if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.8) fn(dx < 0 ? 1 : -1); }, { passive: true }); return e; };
const LINGKAR = 2 * Math.PI * 44;

// Baris dengan data-k: yang pindah tempat meluncur, yang baru muncul mekar.
const potret = () => new Map([...document.querySelectorAll('#app [data-k]')].map(e => [e.dataset.k, e.getBoundingClientRect()]));
const luncurkan = dulu => {
  if (!halus() || !dulu.size) return;
  for (const e of document.querySelectorAll('#app [data-k]')) {
    const a = dulu.get(e.dataset.k), b = e.getBoundingClientRect(); if (b.top > innerHeight + 200 || b.bottom < -200) continue;
    if (!a) e.animate([{ opacity: 0, transform: 'scale(.94) translateY(-10px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: PEGAS });
    else if (Math.abs(a.top - b.top) > 1 || Math.abs(a.left - b.left) > 1) e.animate([{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px)` }, { transform: 'none' }], { duration: 420, easing: LACI });
  }
};
// Isi halaman baru naik satu-satu. Pembungkus maskot jangan dipudarin, nanti maskotnya ikut hilang. Kartu yang lagi berubah bentuk dari halaman sebelumnya dilewatin.
const munculkan = (arah = 1) => { if (halus()) [...$('#app').children].slice(0, 12).forEach((e, i, l) => { if (e.matches('header,.depan')) { for (const x of e.querySelectorAll(':scope > :not(.mini,.taman),.taman > svg')) x.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, delay: 150, fill: 'backwards' }); } else if (!e.matches('.menyatu')) e.animate([{ opacity: 0, transform: `translateY(${arah * 38}vh)` }, { opacity: 1, offset: .55 }, { opacity: 1, transform: 'none' }], { duration: 560, delay: 90 + (arah > 0 ? i : Math.max(0, 6 - i)) * 26, easing: LEMBUT, fill: 'backwards' }); }); };
const geserMasuk = (sel, arah) => { if (halus() && arah) for (const e of document.querySelectorAll(sel)) e.animate([{ opacity: 0, transform: `translateX(${arah * 46}px)` }, { opacity: 1, transform: 'none' }], { duration: 380, easing: LEMBUT }); };
const lewatTransisi = fn => {
  if (!halus() || !document.startViewTransition || document.hidden || document.querySelector('dialog[open]')) return fn();
  const t = document.startViewTransition(fn); for (const p of [t.ready, t.finished, t.updateCallbackDone]) p.catch(() => {});
};

// Laci dari bawah; layar penuh mekar dari titik yang disentuh.
const bukaLaci = (d, penuh) => {
  const tutup = HTMLDialogElement.prototype.close.bind(d), [x, y] = sentuh || [innerWidth / 2, innerHeight - 60];
  const r = d.getBoundingClientRect(), pusat = `at ${x - r.left}px ${y - r.top}px`;
  const bingkai = penuh ? [{ clipPath: `circle(0px ${pusat})` }, { clipPath: `circle(${Math.hypot(innerWidth, innerHeight)}px ${pusat})` }] : [{ transform: 'translateY(100%)' }, { transform: 'none' }];
  if (halus()) d.animate(bingkai, { duration: penuh ? 520 : 460, easing: penuh ? 'cubic-bezier(.4,0,.1,1)' : LACI });
  d.close = () => {
    if (d.dataset.tutup) return; d.dataset.tutup = 1;
    if (!halus()) return tutup();
    const beres = () => { if (d.open) tutup(); }; d.animate(penuh ? [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(40px) scale(.97)' }] : [{ transform: d.style.transform || 'none' }, { transform: 'translateY(100%)' }], { duration: 230, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' }).finished.then(beres, beres);
  };
  // Laci bisa ditarik turun buat nutup.
  if (!penuh) {
    const k = d.querySelector('.dh'); let y0 = null, y1 = 0;
    k.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; y0 = e.clientY; y1 = 0; k.setPointerCapture(e.pointerId); });
    k.addEventListener('pointermove', e => { if (y0 === null) return; y1 = Math.max(0, e.clientY - y0); d.style.transform = `translateY(${y1}px)`; });
    const lepas = () => { if (y0 === null) return; y0 = null; if (y1 > 90) return d.close(); d.style.transform = ''; if (y1 && halus()) d.animate([{ transform: `translateY(${y1}px)` }, { transform: 'none' }], { duration: 380, easing: PEGAS }); };
    k.addEventListener('pointerup', lepas); k.addEventListener('pointercancel', lepas);
  }
  d.addEventListener('cancel', e => { e.preventDefault(); d.close(); });
};

const rayakan = dekat => {
  if (!halus() || !dekat) return;
  const r = dekat.getBoundingClientRect(), w = ['#0f917b', '#d9730d', '#7765b8', '#f0b750', '#e9826b'];
  for (let i = 0; i < 34; i++) {
    const e = document.createElement('i'), s = Math.random() * 6.283, j = 70 + Math.random() * 130, x = Math.cos(s) * j, y = Math.sin(s) * j - 60;
    e.className = 'kertas'; e.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px;background:${w[i % 5]}`; (dekat.closest('dialog') || document.body).append(e);
    e.animate([{ transform: 'translate(-50%,-50%) scale(.2)', opacity: 1 }, { transform: `translate(${x}px,${y}px) rotate(${x * 2}deg)`, opacity: 1, offset: .45, easing: 'cubic-bezier(.4,0,1,1)' }, { transform: `translate(${x * 1.25}px,${y + 260}px) rotate(${x * 6}deg)`, opacity: 0 }], { duration: 1100 + Math.random() * 500, easing: 'cubic-bezier(.1,.8,.3,1)' }).finished.then(() => e.remove(), () => e.remove());
  }
};

// Roda angka melengkung. Geser, putar roda mouse, atau panah atas/bawah.
const TINGGI = 52;
const roda = (pilihan, nilai, tulisan, ubah, label) => {
  let kini = Math.max(0, pilihan.indexOf(nilai)), antre = 0;
  const w = h('div.roda', { tabIndex: 0, role: 'spinbutton', 'aria-label': label }), isi = pilihan.map(v => h('div', { onclick: () => ke(pilihan.indexOf(v)) }, tulisan(v)));
  w.append(...isi);
  const ke = (i, langsung) => w.scrollTo({ top: Math.max(0, Math.min(pilihan.length - 1, i)) * TINGGI, behavior: langsung || !halus() ? 'instant' : 'smooth' });
  const lukis = () => {
    antre = 0; const p = w.scrollTop / TINGGI, i = Math.max(0, Math.min(pilihan.length - 1, Math.round(p)));
    for (let k = Math.max(0, i - 7); k < Math.min(isi.length, i + 8); k++) { const d = k - p, a = Math.max(-90, Math.min(90, d * 20)), s = a * Math.PI / 180, j = Math.abs(d); isi[k].style.transform = `translate(${-(1 - Math.cos(s)) * 150}px,${150 * Math.sin(s) - d * TINGGI}px) rotate(${a}deg) scale(${1 + Math.max(0, 1 - j) * .5})`; isi[k].style.opacity = Math.max(0, Math.min(1, j < 1 ? 1 - j * .55 : .45 - Math.max(0, j - 2.4) * .3)); isi[k].style.fontWeight = j < .5 ? 800 : 600; }
    w.setAttribute('aria-valuenow', pilihan[i]); w.setAttribute('aria-valuetext', tulisan(pilihan[i]));
    if (i !== kini) { kini = i; try { navigator.vibrate?.(6); } catch {} ubah(pilihan[i]); }
  };
  w.addEventListener('scroll', () => { antre ||= requestAnimationFrame(lukis); }, { passive: true });
  w.addEventListener('keydown', e => { const n = { ArrowDown: 1, ArrowUp: -1, PageDown: 5, PageUp: -5 }[e.key]; if (n) { e.preventDefault(); ke(kini + n); } });
  w.pasang = () => { ke(kini, true); lukis(); };
  return w;
};
