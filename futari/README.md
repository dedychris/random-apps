# Futari

App bareng buat berdua: uang, workout, dan kalender. Jalan sebagai artifact Claude, tanpa server sendiri. "Futari" artinya "berdua" dalam bahasa Jepang.

| File | Isi |
|---|---|
| `index.html` | kerangka dan gaya |
| `gambar.js`, `ikon.js` | pemandangan SVG yang warnanya bisa siang atau senja, ikon Lucide (ISC) |
| `gerak.js` | semua animasi: pindah halaman, laci, roda angka, angka ngalir (mati kalau HP minta gerakan dikurangin) |
| `hitung.js` | hitungan periode, anggaran, streak, jadwal berulang (tanpa DOM) |
| `inti.js` | alat bersama, bentuk data, dialog |
| `tema.js` | mode terang/gelap, warna latar, warna utama per akun |
| `uang.js`, `olahraga.js`, `kalender.js` | tiap bagian |
| `app.js` | halaman depan, menu, sambungan database |

- Nama orang, anggaran, latihan, jadwal, dan semua catatan ada di database artifact, **bukan** di repo ini. Jangan commit datanya.
- Kemampuan artifact: `db` (baca/tulis khusus Editor), `sample` dengan `images` (baca foto bill), `downloads` (CSV), `user`, `ui`.
- Foto bill dikirim sekali ke Claude buat dibaca dan nggak disimpan.
