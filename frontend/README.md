# Si-KASBEN Frontend

Frontend **Sistem Informasi Kas Bendahara Digital** (web-based) dibangun dengan **React.js + Vite**.
Backend: NestJS (dikerjakan terpisah).

## Fitur

- Login (JWT) + proteksi halaman
- Dashboard: saldo, total pemasukan/pengeluaran, grafik 6 bulan, transaksi terbaru
- Transaksi: tambah, ubah, hapus, cari, filter jenis & bulan, ekspor CSV
- Kategori: CRUD kategori pemasukan/pengeluaran
- Laporan: buku kas per periode (saldo awal, saldo berjalan, rekap per kategori), cetak & ekspor CSV
- **Mode demo** tanpa backend (data disimpan di localStorage)

## Menjalankan

```bash
npm install
cp .env.example .env     # Windows: copy .env.example .env
npm run dev
```

Buka http://localhost:5173 . Mode demo: login `admin` / `admin123`.

## Struktur Folder

```
src/
├── main.jsx                  titik masuk aplikasi
├── App.jsx                   daftar rute
├── config.js                 membaca isi .env
├── index.css                 seluruh gaya tampilan
├── context/AuthContext.jsx   state login (token + user)
├── components/               Layout, ProtectedRoute, Modal, StatCard, StatusBlock
├── pages/                    Login, Dashboard, Transaksi, Kategori, Laporan
├── services/
│   ├── api.js                fetch + token JWT + penanganan error
│   ├── kasbenService.js      SEMUA panggilan ke backend (ubah endpoint di sini)
│   └── mockDb.js             backend palsu untuk mode demo
└── utils/                    format rupiah/tanggal, ekspor CSV
```

## Menyambungkan ke Backend NestJS

1. Jalankan backend NestJS (default `http://localhost:3000`).
2. Di file `.env` frontend ubah:
   ```
   VITE_USE_MOCK=false
   VITE_PROXY_TARGET=http://localhost:3000
   ```
3. Restart `npm run dev`.
4. Jika backend memakai `app.setGlobalPrefix('api')`, hapus baris `rewrite` di `vite.config.js`.
5. Jika login backend memakai email, set `VITE_LOGIN_FIELD=email`.

### Kontrak API yang diharapkan dari backend

| Method | Endpoint | Body | Respon |
| --- | --- | --- | --- |
| POST | `/auth/login` | `{ username, password }` | `{ access_token, user: { id, nama, role } }` |
| GET | `/kategori` | - | `Kategori[]` |
| POST | `/kategori` | `{ nama, jenis }` | kategori baru |
| PATCH | `/kategori/:id` | `{ nama, jenis }` | kategori terbaru |
| DELETE | `/kategori/:id` | - | - |
| GET | `/transaksi` | - | `Transaksi[]` |
| POST | `/transaksi` | `{ tanggal, jenis, kategoriId, keterangan, jumlah }` | transaksi baru |
| PATCH | `/transaksi/:id` | sama seperti POST | transaksi terbaru |
| DELETE | `/transaksi/:id` | - | - |

```
Kategori  = { id, nama, jenis: 'masuk' | 'keluar' }
Transaksi = { id, tanggal: 'YYYY-MM-DD', jenis: 'masuk' | 'keluar',
              kategoriId, kategori (nama atau objek { id, nama }), keterangan, jumlah }
```

Semua endpoint selain login mengirim header `Authorization: Bearer <token>`.
Jika nama field backend berbeda, cukup sesuaikan fungsi `normTransaksi` dan `bodyTransaksi`
di `src/services/kasbenService.js`.

### CORS

Saat development, CORS tidak masalah karena Vite memakai proxy. Untuk production
(frontend & backend beda domain) aktifkan di NestJS:

```ts
app.enableCors({ origin: 'https://domain-frontend-kamu.com' });
```

## Build untuk production

```bash
npm run build      # hasil di folder dist/
npm run preview    # uji hasil build secara lokal
```

Isi `VITE_API_URL` dengan URL backend lengkap sebelum build, lalu upload isi `dist/` ke hosting
(Netlify, Vercel, Nginx, dll). Karena memakai React Router, atur fallback semua rute ke `index.html`.
