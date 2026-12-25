# Mosaic Projects

Dashboard pengelolaan proyek berbasis React, Vite, dan React Router. Fitur mencakup daftar dan detail proyek, CRUD, pencarian, filter, pengurutan, dan pagination.

## Menjalankan aplikasi

```sh
npm.cmd install
npm.cmd run dev
```

Buka alamat lokal yang ditampilkan Vite di terminal. Jalankan server satu kali saja. Jika muncul pesan `Found another Vite dev process`, gunakan alamat dari server yang sudah berjalan atau hentikan proses lama dengan `Ctrl+C` di terminalnya sebelum menjalankan `npm run dev` kembali. Jangan gunakan `--bypass-lock` atau menghapus file lock saat server lama masih aktif.

## Pemeriksaan

```sh
npm.cmd run lint
npm.cmd run build
```

## Struktur sumber

- `src/components/` — komponen UI yang digunakan ulang
- `src/pages/` — halaman daftar dan detail proyek
- `src/layouts/` — kerangka aplikasi dan navigasi
- `src/hooks/projectHooks.js` — state, form, dan alur proyek
- `src/services/projectApi.js` — komunikasi API proyek
- `src/utils/` — format tanggal dan label tampilan
- `src/styles/` — stylesheet global dan aplikasi

## API dan rute

Data proyek diambil dari MockAPI. Endpoint dan transformasi data berada di `src/services/projectApi.js`.

- `/projects` — daftar proyek
- `/projects/:projectId` — detail proyek
