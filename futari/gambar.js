// Dua temen kecil Futari: Oni (onigiri) sama Mochi. Semua digambar pakai SVG, warnanya ikut tema lewat variabel CSS.
const GAMBAR = (() => {
  const muka = (m = 'senyum') => (m === 'melek'
    ? '<circle cx="-17" cy="0" r="3.4" fill="#2b2a28"/><circle cx="17" cy="0" r="3.4" fill="#2b2a28"/>'
    : '<path d="M-24-1q7 6 14 0M10-1q7 6 14 0"/>')
    + (m === 'tidur' ? '<circle cx="0" cy="11" r="3.5" fill="#2b2a28"/>' : m === 'girang' ? '<path d="M-8 7q8 12 16 0z" fill="#e9826b"/>' : '<path d="M-6 8q6 6 12 0"/>')
    + '<g fill="#ffbd9e" stroke="none"><ellipse cx="-31" cy="9" rx="7" ry="4.5"/><ellipse cx="31" cy="9" rx="7" ry="4.5"/></g>';
  const g = (x, y, s, isi, putar = 0) => `<g transform="translate(${x} ${y}) rotate(${putar}) scale(${s})" stroke="#2b2a28" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none">${isi}</g>`;
  const badanOni = '<path d="M0-60C15-60 24-49 34-31 46-9 63 13 63 34 63 51 51 57 34 57H-34C-51 57-63 51-63 34-63 13-46-9-34-31-24-49-15-60 0-60Z" fill="#fffdf8"/><path d="M-21 57V31q0-5 5-5h32q5 0 5 5v26z" fill="#465442"/>';
  const oni = (m, pos = 'duduk', lain = '') => (pos === 'angkat'
    ? '<path d="M-45-6C-62-18-68-34-64-50M45-6C62-18 68-34 64-50" stroke="#2b2a28" stroke-width="17"/><path d="M-45-6C-62-18-68-34-64-50M45-6C62-18 68-34 64-50" stroke="#fffdf8" stroke-width="11"/>' : '')
    + (pos === 'angkat' ? '<path d="M-24 56v16M24 56v16" stroke-width="17"/><path d="M-24 56v15M24 56v15" stroke="#fffdf8" stroke-width="11"/>' : '')
    + badanOni + (pos === 'duduk' ? '<ellipse cx="-33" cy="56" rx="17" ry="9" fill="#fffdf8"/><ellipse cx="33" cy="56" rx="17" ry="9" fill="#fffdf8"/>' : '') + muka(m) + lain;
  const mochi = (m, lain = '') => '<path d="M0-46C35-46 56-18 56 14 56 43 39 51 0 51S-56 43-56 14C-56-18-35-46 0-46Z" fill="#fde3da"/><ellipse cx="-22" cy="51" rx="15" ry="8" fill="#fde3da"/><ellipse cx="22" cy="51" rx="15" ry="8" fill="#fde3da"/>' + muka(m)
    + '<g transform="translate(26-40)" stroke-width="2">' + [0, 72, 144, 216, 288].map(r => `<ellipse cx="0" cy="-7" rx="5" ry="6.5" fill="#ffb27d" transform="rotate(${r})"/>`).join('') + '<circle r="4" fill="#fff3c9"/></g>' + lain;
  const pakis = (x, y, t, s = 1, miring = 0) => `<g transform="translate(${x} ${y}) rotate(${miring}) scale(${s})" stroke="var(--daun-g)" stroke-width="1.6" fill="var(--daun)"><path d="M0 0V${-t}" fill="none"/>` + Array.from({ length: Math.floor(t / 13) }, (_, i) => { const yy = -8 - i * 13, k = 1 - i * 13 / t * .55; return `<ellipse cx="${11 * k}" cy="${yy - 4}" rx="${11 * k}" ry="${4.6 * k}" transform="rotate(-32 0 ${yy})"/><ellipse cx="${-11 * k}" cy="${yy - 4}" rx="${11 * k}" ry="${4.6 * k}" transform="rotate(32 0 ${yy})"/>`; }).join('') + '</g>';
  const rumput = 'M20 208q30-6 62-2M112 214h34M250 213q36 3 62-1M330 206h36M176 219h48';
  const bungkus = (vb, isi, kls = '') => `<svg class="gb ${kls}" viewBox="${vb}" aria-hidden="true">${isi}</svg>`;
  const latar = '<circle cx="306" cy="52" r="25" fill="var(--matahari)"/><path d="M0 172C50 128 92 142 132 164 178 116 236 122 284 156 322 134 360 138 390 158V232H0Z" fill="var(--bukit)"/><path d="M0 200Q195 176 390 200V232H0Z" fill="var(--tanah)"/>'
    + `<path d="${rumput}" stroke="var(--garis-g)" stroke-width="1.8" stroke-linecap="round" fill="none"/>`;
  const burung = '<path d="M92 52q6-7 11 0q6-7 11 0M126 34q5-6 9 0q5-6 9 0" stroke="var(--garis-g)" stroke-width="2" fill="none" stroke-linecap="round"/>';
  const daun = pakis(40, 206, 84, 1, -6) + pakis(68, 210, 52, .9, 10) + pakis(352, 206, 92, 1, 6) + pakis(326, 211, 50, .9, -12);
  const ikat = '<path d="M-31-36Q0-25 31-36L36-26Q0-14-36-26Z" fill="#e9826b"/>';
  const barbel = '<path d="M-84-56H84" stroke="var(--garis-g)" stroke-width="5"/><g fill="#8f9b86"><rect x="-98" y="-74" width="14" height="36" rx="5"/><rect x="84" y="-74" width="14" height="36" rx="5"/></g>';
  return {
    duo: { biasa: bungkus('0 0 390 232', latar + burung + daun + g(152, 146, 1, oni('senyum')) + g(247, 155, .95, mochi('senyum'))),
      girang: bungkus('0 0 390 232', latar + burung + daun + g(150, 138, .94, oni('girang', 'angkat', ikat)) + g(254, 155, .95, mochi('girang'))),
      santai: bungkus('0 0 390 232', latar + daun + g(150, 154, .95, oni('tidur'), -5) + g(246, 158, .95, mochi('tidur'), 6) + '<g font-family="Caveat,cursive" font-weight="700" fill="var(--garis-g)"><text x="200" y="92" font-size="22">z</text><text x="214" y="76" font-size="28">z</text></g>') },
    angkat: bungkus('-105 -80 210 160', g(0, 0, .98, oni('girang', 'angkat', ikat + barbel))),
    libur: bungkus('-105 -80 210 160', g(0, 8, .98, oni('tidur'), -4) + '<g font-family="Caveat,cursive" font-weight="700" fill="var(--garis-g)"><text x="52" y="-34" font-size="26">z</text><text x="68" y="-52" font-size="34">z</text></g>'),
    mochi: bungkus('-105 -70 210 140', pakis(-78, 58, 60, .9, -8) + pakis(80, 58, 66, .9, 8) + g(0, 4, .98, mochi('melek')))
  };
})();
