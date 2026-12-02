# TableFlow — Peta Meja

Dashboard operasional restoran dengan tampilan bergaya DineAssist, dibangun di atas konsep [TableFlow Dashboard](https://github.com/tegar-izo/tableflow-dashboard). Fitur sengaja dipangkas menjadi satu layar saja: pemantauan meja.

## Halaman

- **Peta Meja** — denah interaktif per lantai dengan status meja, panel detail, simulasi perubahan status, aktivitas terbaru, dan status kamera per zona.

## Menjalankan

Tidak memerlukan build atau dependensi.

```bash
python3 -m http.server 8000
# buka http://localhost:8000
```

Atau buka `index.html` langsung melalui ekstensi Live Server.

## Struktur

- `index.html` — kerangka halaman, sidebar, dan layar Peta Meja.
- `styles.css` — token desain, komponen, dan tata letak responsif.
- `app.js` — data simulasi meja dan seluruh interaksi peta.

## Batasan

Ini prototipe frontend. Semua data meja adalah simulasi dan hanya tersimpan di memori browser; memuat ulang halaman mengembalikan data awal. Belum ada backend, database, autentikasi, maupun computer vision untuk kamera. Denah meja bersifat ilustratif.
