# Balik ke Dota

Panduan Dota 2 buat yang pensiun di 2023. Situsnya di `docs/dota2/`, statis, tanpa build step. Buka `docs/dota2/index.html` langsung di browser juga jalan.

| File | Isi |
| --- | --- |
| `docs/dota2/content.js` | Semua teks panduan: tabel 2023 lawan sekarang, role, 40 hero pilihan, catatan item |
| `docs/dota2/app.js` | Halaman, map interaktif, filter |
| `docs/dota2/vision.js` | Hitungan vision ward: tinggi tanah, pohon, fow blocker |
| `docs/dota2/data/` | Hasil script di folder ini, jangan diedit tangan |

## Update waktu ada patch baru

Butuh Python 3 dengan numpy dan Pillow, plus clone penuh [odota/dotaconstants](https://github.com/odota/dotaconstants) dan [leamare/dota-interactive-map](https://github.com/leamare/dota-interactive-map).

1. Ganti timestamp awal patch di `pipeline/pull.py`.
2. Dari folder kerja kosong, simpan `https://api.opendota.com/api/heroStats` jadi `heroStats.json`, lalu jalanin berurutan:

```bash
export MAPDATA=/path/dota-interactive-map DOTACONST=/path/dotaconstants
P=/path/random-apps/dota2-comeback/pipeline
python3 $P/pull.py && python3 $P/left.py && python3 $P/uniq.py && python3 $P/heroes_stat.py && python3 $P/thin.py
```

3. Salin `uniq.json` ke `extra/ward_spots.json`, `hstat.json` ke `extra/hero_stats.json`, `thin.json` ke `extra/thin_builds.json`.
4. Jalanin `build_map.py`, `build_data.py`, `build_img.py`, dan `make_wards.py` dari folder ini. `build_img.py` harus setelah `build_data.py`, karena urutan ikon di sprite ikut data itu. Nomor id ward bisa berubah, jadi cek lagi nama dan penjelasannya di `make_wards.py`.

`extra/ability_desc.json` dan `extra/desc_values.json` diambil dari datafeed dota2.com, buat deskripsi yang kosong di dotaconstants.

## Batasannya

- Vision dihitung dari data terrain, bukan dari engine Dota. Tinggi titik ward pro cocok 99% dengan grid ini, tapi pinggiran bayangannya bisa beda sedikit.
- Vision dianggap siang dan malam sama, dan pohon dianggap utuh semua.
- Statistik match per 22 Desember 2026.

Gambar hero dan item milik Valve. Terrain dari leamare/dota-interactive-map (ISC). Statistik dari OpenDota.
