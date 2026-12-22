/* Simulasi vision ground di grid terrain Dota 2 (64 unit per sel).
   Aturan: sel yang lebih tinggi dari ward, pohon yang puncaknya lebih tinggi dari ward,
   dan fow blocker menutup garis pandang. Pohon dihitung 2 level di atas tanahnya. */
(function () {
  const M = window.MAP, N = M.n, raw = atob(M.grid);
  const lvl = new Uint8Array(N * N), flag = new Uint8Array(N * N), treeTop = new Uint8Array(N * N);
  for (let i = 0; i < N * N; i++) { const b = raw.charCodeAt(i); lvl[i] = b & 15; flag[i] = b >> 4; }
  for (const [x, y, e] of M.trees)                      // satu pohon = 2x2 sel
    for (const dx of [-1, 0]) for (const dy of [-1, 0]) {
      const i = (y + dy) * N + x + dx;
      if (i >= 0 && i < N * N) treeTop[i] = Math.max(treeTop[i], e + 2);
    }
  const NAV = 1, FOW = 2, NOWARD = 4;
  const toGrid = v => Math.round((v - M.org) / M.cell);

  function blocks(i, z) { return lvl[i] > z || treeTop[i] > z || (flag[i] & FOW) !== 0; }

  function clear(x0, y0, x1, y1, z) {                   // sel di antara dua titik, ujung tidak dihitung
    const dx = x1 - x0, dy = y1 - y0, n = Math.max(Math.abs(dx), Math.abs(dy));
    for (let s = 1; s < n; s++) {
      const x = x0 + dx * s / n, y = y0 + dy * s / n;
      const fx = Math.floor(x + 1e-6), fy = Math.floor(y + 1e-6), cx = Math.ceil(x - 1e-6), cy = Math.ceil(y - 1e-6);
      // garis lewat di antara dua sel: tertutup hanya kalau dua-duanya menutup
      if (blocks(fy * N + fx, z) && blocks(cy * N + cx, z)) return false;
    }
    return true;
  }

  function why(wx, wy) {                                // alasan ward tidak bisa ditaruh, null kalau bisa
    const x = toGrid(wx), y = toGrid(wy);
    if (x < 1 || y < 1 || x >= N - 1 || y >= N - 1) return 'Di luar map.';
    const i = y * N + x;
    if (flag[i] & NOWARD) return 'Area ini memang dilarang buat ward.';
    if (treeTop[i]) return 'Ketutup pohon. Geser sedikit ke tanah kosong.';
    if ((flag[i] & NAV) || lvl[i] === 15) return 'Bukan tanah yang bisa diinjak.';
    return null;
  }

  function see(wx, wy, radius) {
    const gx = toGrid(wx), gy = toGrid(wy), z = lvl[gy * N + gx], r = radius / M.cell, R = Math.ceil(r);
    const cells = []; let total = 0;
    for (let y = Math.max(0, gy - R); y <= Math.min(N - 1, gy + R); y++)
      for (let x = Math.max(0, gx - R); x <= Math.min(N - 1, gx + R); x++) {
        if ((x - gx) ** 2 + (y - gy) ** 2 > r * r) continue;
        const i = y * N + x;
        if (lvl[i] === 15 || ((flag[i] & NAV) && !treeTop[i])) { if (!blocks(i, z) && clear(gx, gy, x, y, z)) cells.push(i); continue; }
        total++;
        if (!blocks(i, z) && clear(gx, gy, x, y, z)) cells.push(i);
      }
    const walk = cells.filter(i => !(flag[i] & NAV)).length;
    return { cells, level: z, pct: total ? Math.min(100, Math.round(walk / total * 100)) : 0 };
  }
  window.Vision = { see, why, N, idx: (x, y) => toGrid(y) * N + toGrid(x), level: (x, y) => lvl[toGrid(y) * N + toGrid(x)],
    sees: (v, x, y) => v.cells.includes(toGrid(y) * N + toGrid(x)) };
})();
