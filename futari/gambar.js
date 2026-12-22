// Bukitnya sengaja lebih lebar dari viewBox, jadi di layar lebar tetap penuh tanpa kepotong.
// Pemandangan Futari, digambar pakai SVG. Warnanya dari variabel CSS (--g1 dan seterusnya), jadi satu gambar bisa jadi siang atau senja.
const MATAHARI = '<g class="sinar" stroke="var(--g-bola)" stroke-width="5" stroke-linecap="round">' + Array.from({ length: 8 }, (_, i) => `<path d="M0-47V-59" transform="rotate(${i * 45})"/>`).join('') + '</g><circle r="35" fill="var(--g-bola)"/>';
const PEMANDANGAN = (() => {
  const cemara = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0-100 9-72 5-73 17-42 10-44 26 0H-26L-10-44-17-42-5-73-9-72Z" fill="var(--g-pohon)"/><path d="M0-100-9-72-5-73-17-42-10-44-26 0H0Z" fill="var(--g-pohon2)"/></g>`;
  const awan = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="M-46 8Q-36-2-24 1-16-12-2-7 10-14 20-2 34-5 46 8Z" fill="var(--g-awan)"/>`;
  const semak = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="M-26 8Q-28-6-15-7-10-19 2-14 14-17 17-5 27-3 26 8Z" fill="var(--g-pohon)"/>`;
  return '<svg class="alam" viewBox="0 0 360 220" aria-hidden="true"><g class="hanyut">' + awan(92, 34, .9) + awan(300, 66, 1) + awan(44, 88, .8) + awan(-76, 44, 1) + awan(424, 30, .9) + '</g><g transform="translate(180 82)">' + MATAHARI + '</g>'
    + '<g class="terbang" stroke="var(--g-pohon2)" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M76 122q5-1 7 4 2-5 8-6M98 104q4-1 5 3 2-4 6-5M250 122q5-1 6 4 2-5 7-6M280 132q4-1 5 3 2-4 6-5"/></g>'
    + '<path d="M-180 192Q-90 158 0 176 70 158 150 184 250 160 360 178 450 192 540 170V230H-180Z" fill="var(--g-bukit1)"/>' + semak(132, 184, .8) + cemara(330, 180, .56) + cemara(352, 178, .74) + semak(268, 170, 1)
    + '<path d="M96 220Q160 188 232 184 300 176 360 140 430 104 540 116V230H80Z" fill="var(--g-bukit2)"/>' + cemara(22, 214, 1.12) + cemara(58, 216, .78) + cemara(-42, 210, .9) + cemara(-86, 214, 1.2) + cemara(396, 158, .9) + '<path d="M-180 212Q-80 194 0 206 60 196 130 220V230H-180Z" fill="var(--g-bukit3)"/><path d="M196 220Q290 206 360 182 440 156 540 164V230H196Z" fill="var(--g-bukit3)"/></svg>';
})();
