# Si-KASBEN
**Sistem Informasi Kas Bendahara Digital**

Si-KASBEN merupakan aplikasi berbasis web yang dikembangkan untuk membantu pengelolaan kas secara digital, mulai dari pencatatan pemasukan dan pengeluaran hingga pengelolaan data transaksi.

## Project Structure

text
Si-KASBEN/
├── backend/    # Backend menggunakan NestJS
├── frontend/   # Frontend aplikasi web
└── README.md


## Backend

Backend dikembangkan menggunakan teknologi:

- **NestJS** – Framework backend berbasis Node.js.
- **TypeScript** – Bahasa pemrograman.
- **PostgreSQL** – Database.
- **Prisma ORM** – Pengelolaan database.
- **JWT** – Autentikasi pengguna.
- **Bcrypt** – Hashing password.

### Fitur yang sudah dikembangkan

- [x] Setup project NestJS.
- [x] Koneksi database PostgreSQL.
- [x] Integrasi Prisma ORM.
- [x] Registrasi pengguna.
- [x] Login pengguna.
- [x] Password hashing menggunakan Bcrypt.
- [x] Autentikasi menggunakan JWT.
- [x] Endpoint profil pengguna dengan proteksi JWT.

### Project Setup

Masuk ke folder backend:

bash
cd backend
npm install


Buat file `.env` berdasarkan konfigurasi database lokal. Jangan mengunggah file `.env` yang berisi kredensial rahasia.

Jalankan migrasi database:

bash
npx prisma migrate dev
npx prisma generate


### Running the Backend

Mode development:

bash
npm run start:dev


Mode production:

bash
npm run build
npm run start:prod


### API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Registrasi pengguna |
| POST | `/auth/login` | Login pengguna |
| GET | `/auth/profile` | Mendapatkan profil pengguna (JWT) |

## Development Status

Project masih dalam tahap pengembangan. Fitur backend dan frontend akan terus diperbarui sesuai progres pengerjaan tim.

## Team

Dikembangkan sebagai project tim Si-KASBEN.
