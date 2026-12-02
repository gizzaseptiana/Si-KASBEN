// Satu pintu untuk semua pemanggilan data.
// - VITE_USE_MOCK=true  -> data dari mockDb (localStorage)
// - VITE_USE_MOCK=false -> data dari backend NestJS lewat fetch
//
// KONTRAK API yang diharapkan dari backend (silakan sesuaikan di file ini jika berbeda):
//
//   POST   /auth/login        body: { username, password }  -> { access_token, user }
//   GET    /kategori          -> Kategori[]
//   POST   /kategori          body: { nama, jenis }
//   PATCH  /kategori/:id      body: { nama, jenis }
//   DELETE /kategori/:id
//   GET    /transaksi         -> Transaksi[]
//   POST   /transaksi         body: { tanggal, jenis, kategoriId, keterangan, jumlah }
//   PATCH  /transaksi/:id     body: { tanggal, jenis, kategoriId, keterangan, jumlah }
//   DELETE /transaksi/:id
//
//   Kategori  = { id, nama, jenis: 'masuk' | 'keluar' }
//   Transaksi = { id, tanggal: 'YYYY-MM-DD', jenis: 'masuk' | 'keluar',
//                 kategoriId, kategori (nama kategori), keterangan, jumlah }

import { USE_MOCK, LOGIN_FIELD } from '../config';
import { get, post, patch, del } from './api';
import { mockApi } from './mockDb';

// Backend kadang membungkus array dalam { data: [...] }
const unwrap = (res) => (Array.isArray(res) ? res : res?.data ?? []);

// Samakan bentuk data dari backend supaya halaman tidak perlu tahu detail backend.
// Ubah fungsi ini bila nama field di backend temanmu berbeda.
const normTransaksi = (t) => ({
  id: t.id,
  tanggal: String(t.tanggal).slice(0, 10),
  jenis: t.jenis,
  kategoriId: t.kategoriId ?? t.kategori?.id ?? null,
  kategori: typeof t.kategori === 'string' ? t.kategori : t.kategori?.nama ?? '-',
  keterangan: t.keterangan ?? '',
  jumlah: Number(t.jumlah) || 0,
});

const bodyTransaksi = (p) => ({
  tanggal: p.tanggal,
  jenis: p.jenis,
  kategoriId: Number(p.kategoriId),
  keterangan: p.keterangan || '',
  jumlah: Number(p.jumlah),
});

export const authApi = {
  login: (username, password) =>
    USE_MOCK
      ? mockApi.login({ username, password })
      : post('/auth/login', { [LOGIN_FIELD]: username, password }),
};

export const kategoriApi = {
  list: async () => (USE_MOCK ? mockApi.listKategori() : unwrap(await get('/kategori'))),
  create: (p) => (USE_MOCK ? mockApi.createKategori(p) : post('/kategori', { nama: p.nama, jenis: p.jenis })),
  update: (id, p) =>
    USE_MOCK ? mockApi.updateKategori(id, p) : patch(`/kategori/${id}`, { nama: p.nama, jenis: p.jenis }),
  remove: (id) => (USE_MOCK ? mockApi.deleteKategori(id) : del(`/kategori/${id}`)),
};

export const transaksiApi = {
  list: async () => {
    const rows = USE_MOCK ? await mockApi.listTransaksi() : unwrap(await get('/transaksi'));
    return rows
      .map(normTransaksi)
      .sort((a, b) => (a.tanggal === b.tanggal ? b.id - a.id : b.tanggal.localeCompare(a.tanggal)));
  },
  create: (p) => (USE_MOCK ? mockApi.createTransaksi(p) : post('/transaksi', bodyTransaksi(p))),
  update: (id, p) =>
    USE_MOCK ? mockApi.updateTransaksi(id, p) : patch(`/transaksi/${id}`, bodyTransaksi(p)),
  remove: (id) => (USE_MOCK ? mockApi.deleteTransaksi(id) : del(`/transaksi/${id}`)),
};
