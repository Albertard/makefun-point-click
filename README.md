# Warung Senja — Surat Terakhir

[![competition](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Albertard/makefun-point-click/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Albertard/makefun-point-click/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

Entry untuk bounty [make.fun — Make the best point and click game](https://make.fun/bounty/best-point-and-click-game-20261206-2000).

## Premis

Senja di sebuah warung kopi kayu. Raka, pengelana muda, datang membawa **Surat
Terlipat** untuk Ibu Sari — tapi Ibu Sari justru kehilangan resep kopi almarhum
suaminya, dan hanya Raka yang bisa menemukannya sebelum malam turun.

## Cara main

- **Klik hotspot** — Raka berjalan ke sana lalu berinteraksi (bicara, membuka,
  mengambil). Hotspot: Radio Tua, Ibu Sari, Kucing Mochi, Peti Kayu Terkunci.
- **Klik benda di tas** — memilihnya, lalu klik hotspot untuk memakai benda itu.
- **Tab / Enter** — ganti hotspot dan aktifkan lewat keyboard. **← → / A D** —
  jalan manual. **M** — suara hidup/mati.
- **Tujuan** — bicara dengan Ibu Sari → cari kunci di radio → buka peti →
  berikan Halaman Resep ke Ibu Sari → Kopi Senja terseduh. **TAMAT.**

Ibu Sari mengingat progresmu: dialognya berubah setiap kali cerita maju. Mochi
si kucing pun punya petunjuknya sendiri — kalau kau sudah mendengar ceritanya.

## Menjalankan

```sh
node serve.ts
# buka http://localhost:8080
```

Game berupa file statis di `game/` (Canvas 2D, tanpa library, tanpa network).
Semua gambar dilukis lewat canvas, semua suara dibuat dengan WebAudio.
Screenshot deterministik: `?shot=start|talk|chest|end&seed=1`.

## Struktur

- `game/src/config.js` — angka tuning, warna, dan geometri hotspot
- `game/src/state.js` — aturan main: tahap cerita, jalan, dan interaksi
- `game/src/dialogue.js` — semua baris dialog, dipilih menurut tahap cerita
- `game/src/inventory.js` — isi tas dan ikon tiap benda
- `game/src/world.js` — adegan yang dilukis: langit senja, warung, tokoh
- `game/src/render.js` — bingkai: HUD, kotak dialog, strip inventory, banner TAMAT
- `game/src/input.js` — klik, hover, Tab/Enter, dan jalan manual
- `game/src/audio.js` — efek suara WebAudio (tanpa file audio)
- `game/src/shots.js` — empat adegan deterministik untuk screenshot
- `game/src/main.js` — boot dan loop utama
