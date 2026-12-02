// Backend palsu berbasis localStorage, dipakai saat VITE_USE_MOCK=true.
// Tujuannya agar frontend bisa dikembangkan & didemokan tanpa menunggu backend NestJS.

import { hariIni } from '../utils/format';

const DB_KEY = 'kasben_mock_db_v1';
const wait = (ms = 250) => new Promise((r) => setTimeout(r, ms));

const pad = (n) => String(n).padStart(2, '0');
const tgl = (offsetBulan, hari) => {
  const now = new Date();
  const d = new Date(now.getFullYear(), now.getMonth() - offsetBulan, hari);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

function seed() {
  const kategori = [
    { id: 1, nama: 'Iuran Anggota', jenis: 'masuk' },
    { id: 2, nama: 'Donasi', jenis: 'masuk' },
    { id: 3, nama: 'Dana Kegiatan', jenis: 'masuk' },
    { id: 4, nama: 'Konsumsi', jenis: 'keluar' },
    { id: 5, nama: 'Perlengkapan', jenis: 'keluar' },
    { id: 6, nama: 'Transportasi', jenis: 'keluar' },
    { id: 7, nama: 'Operasional', jenis: 'keluar' },
  ];

  const data = [
    [3, 5, 'masuk', 1, 'Iuran kas anggota periode awal', 1500000],
    [3, 12, 'keluar', 5, 'Beli ATK dan spanduk', 275000],
    [3, 20, 'keluar', 4, 'Konsumsi rapat perdana', 180000],
    [2, 3, 'masuk', 1, 'Iuran kas bulanan', 950000],
    [2, 10, 'masuk', 2, 'Donasi alumni', 500000],
    [2, 18, 'keluar', 6, 'Transport kunjungan kegiatan', 220000],
    [2, 25, 'keluar', 4, 'Konsumsi kajian rutin', 160000],
    [1, 2, 'masuk', 1, 'Iuran kas bulanan', 1000000],
    [1, 9, 'masuk', 3, 'Dana kegiatan dari kampus', 2000000],
    [1, 14, 'keluar', 5, 'Sewa sound system', 450000],
    [1, 22, 'keluar', 7, 'Biaya operasional sekretariat', 130000],
    [0, 1, 'masuk', 1, 'Iuran kas bulanan', 1100000],
    [0, 1, 'keluar', 4, 'Konsumsi rapat bulanan', 145000],
  ];

  const transaksi = data.map((r, i) => ({
    id: i + 1,
    tanggal: tgl(r[0], r[1]),
    jenis: r[2],
    kategoriId: r[3],
    keterangan: r[4],
    jumlah: r[5],
  }));

  // Pastikan tidak ada tanggal di masa depan (kalau hari ini tanggal 1)
  const today = hariIni();
  transaksi.forEach((t) => {
    if (t.tanggal > today) t.tanggal = today;
  });

  return { kategori, transaksi, nextKategoriId: 8, nextTransaksiId: transaksi.length + 1 };
}

function load() {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    /* abaikan, buat ulang */
  }
  const db = seed();
  localStorage.setItem(DB_KEY, JSON.stringify(db));
  return db;
}

const save = (db) => localStorage.setItem(DB_KEY, JSON.stringify(db));

// Hapus semua data dummy lalu isi ulang dari awal (dipakai tombol "Reset data demo")
export function resetMockDb() {
  localStorage.removeItem(DB_KEY);
  load();
}

const withKategori = (db, t) => {
  const k = db.kategori.find((x) => x.id === t.kategoriId);
  return { ...t, kategori: k ? k.nama : '-' };
};

export const mockApi = {
  // ---------- AUTH ----------
  async login({ username, email, password }) {
    await wait();
    const id = (username || email || '').trim();
    if ((id === 'admin' || id === 'admin@kasben.id') && password === 'admin123') {
      return {
        access_token: 'mock-token-kasben',
        user: { id: 1, nama: 'Bendahara Umum', username: 'admin', role: 'bendahara' },
      };
    }
    throw new Error('Username atau password salah.');
  },

  // ---------- KATEGORI ----------
  async listKategori() {
    await wait(150);
    return load().kategori;
  },
  async createKategori(payload) {
    await wait();
    const db = load();
    const item = { id: db.nextKategoriId++, nama: payload.nama.trim(), jenis: payload.jenis };
    db.kategori.push(item);
    save(db);
    return item;
  },
  async updateKategori(id, payload) {
    await wait();
    const db = load();
    const idx = db.kategori.findIndex((k) => k.id === id);
    if (idx < 0) throw new Error('Kategori tidak ditemukan.');
    db.kategori[idx] = { ...db.kategori[idx], nama: payload.nama.trim(), jenis: payload.jenis };
    save(db);
    return db.kategori[idx];
  },
  async deleteKategori(id) {
    await wait();
    const db = load();
    if (db.transaksi.some((t) => t.kategoriId === id)) {
      throw new Error('Kategori masih dipakai oleh transaksi, tidak bisa dihapus.');
    }
    db.kategori = db.kategori.filter((k) => k.id !== id);
    save(db);
    return { success: true };
  },

  // ---------- TRANSAKSI ----------
  async listTransaksi() {
    await wait(200);
    const db = load();
    return db.transaksi
      .map((t) => withKategori(db, t))
      .sort((a, b) => (a.tanggal === b.tanggal ? b.id - a.id : b.tanggal.localeCompare(a.tanggal)));
  },
  async createTransaksi(payload) {
    await wait();
    const db = load();
    const item = {
      id: db.nextTransaksiId++,
      tanggal: payload.tanggal,
      jenis: payload.jenis,
      kategoriId: Number(payload.kategoriId),
      keterangan: payload.keterangan || '',
      jumlah: Number(payload.jumlah),
    };
    db.transaksi.push(item);
    save(db);
    return withKategori(db, item);
  },
  async updateTransaksi(id, payload) {
    await wait();
    const db = load();
    const idx = db.transaksi.findIndex((t) => t.id === id);
    if (idx < 0) throw new Error('Transaksi tidak ditemukan.');
    db.transaksi[idx] = {
      ...db.transaksi[idx],
      tanggal: payload.tanggal,
      jenis: payload.jenis,
      kategoriId: Number(payload.kategoriId),
      keterangan: payload.keterangan || '',
      jumlah: Number(payload.jumlah),
    };
    save(db);
    return withKategori(db, db.transaksi[idx]);
  },
  async deleteTransaksi(id) {
    await wait();
    const db = load();
    db.transaksi = db.transaksi.filter((t) => t.id !== id);
    save(db);
    return { success: true };
  },
};
