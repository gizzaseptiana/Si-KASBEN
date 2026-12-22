import { USE_MOCK, LOGIN_FIELD } from '../config';
import { get, post, patch, del } from './api';
import { mockApi } from './mockDb';

const unwrap = (res) => (Array.isArray(res) ? res : res?.data ?? []);

export const jenisToUi = (jenis) => {
  const v = String(jenis || '').toUpperCase();
  if (v === 'PEMASUKAN' || v === 'MASUK' || v === 'INCOME') return 'masuk';
  if (v === 'PENGELUARAN' || v === 'KELUAR' || v === 'EXPENSE') return 'keluar';
  return jenis;
};

export const jenisToBackend = (jenis) => {
  const v = String(jenis || '').toLowerCase();
  if (v === 'masuk' || v === 'pemasukan' || v === 'income') return 'PEMASUKAN';
  if (v === 'keluar' || v === 'pengeluaran' || v === 'expense') return 'PENGELUARAN';
  return String(jenis || '').toUpperCase();
};

const normKategori = (k) => ({
  id: k.id,
  name: k.name ?? k.nama ?? '',
  nama: k.name ?? k.nama ?? '',
  type: k.type ?? k.jenis ?? 'PEMASUKAN',
  jenis: jenisToUi(k.type ?? k.jenis),
});

const bodyKategori = (p) => ({
  name: p.name ?? p.nama,
  type: jenisToBackend(p.type ?? p.jenis),
});

const normTransaksi = (t) => {
  const rawCategoryId =
    t.categoryId ?? t.kategoriId ?? t.category?.id ?? t.kategori?.id ?? null;

  const categoryName =
    t.category?.name ??
    t.category?.nama ??
    (typeof t.category === 'string' ? t.category : null) ??
    t.kategori?.nama ??
    t.kategori?.name ??
    (typeof t.kategori === 'string' ? t.kategori : '-');

  const rawJenis = t.type ?? t.jenis;

  return {
    id: t.id,
    tanggal: String(t.date ?? t.tanggal ?? '').slice(0, 10),
    type: rawJenis,
    jenis: jenisToUi(rawJenis),
    categoryId: rawCategoryId,
    kategoriId: rawCategoryId,
    kategori: categoryName,
    keterangan: t.description ?? t.note ?? t.keterangan ?? '',
    jumlah: Number(t.amount ?? t.jumlah) || 0,
  };
};

// Jangan ubah categoryId UUID menjadi Number
const bodyTransaksi = (p) => {
  const rawId = p.categoryId ?? p.kategoriId;
  const categoryId =
    rawId === '' || rawId === null || rawId === undefined ? null : String(rawId);

  return {
    date: p.tanggal ?? p.date,
    type: jenisToBackend(p.jenis ?? p.type),
    categoryId,
    description: p.keterangan ?? p.description ?? '',
    amount: Number(p.jumlah ?? p.amount),
  };
};

export const authApi = {
  login: (email, password) =>
    USE_MOCK
      ? mockApi.login({ email, password })
      : post('/auth/login', { [LOGIN_FIELD || 'email']: email, password }),
};

export const kategoriApi = {
  list: async () =>
    USE_MOCK
      ? mockApi.listKategori()
      : unwrap(await get('/categories')).map(normKategori),
  create: (p) =>
    USE_MOCK ? mockApi.createKategori(p) : post('/categories', bodyKategori(p)),
  update: (id, p) =>
    USE_MOCK
      ? mockApi.updateKategori(id, p)
      : patch(`/categories/${id}`, bodyKategori(p)),
  remove: (id) =>
    USE_MOCK ? mockApi.deleteKategori(id) : del(`/categories/${id}`),
};

export const transaksiApi = {
  list: async () => {
    const rows = USE_MOCK
      ? await mockApi.listTransaksi()
      : unwrap(await get('/transactions'));
    return rows.map(normTransaksi).sort((a, b) => {
      if (a.tanggal !== b.tanggal) return b.tanggal.localeCompare(a.tanggal);
      return String(b.id).localeCompare(String(a.id));
    });
  },
  create: (p) =>
    USE_MOCK
      ? mockApi.createTransaksi(p)
      : post('/transactions', bodyTransaksi(p)),
  update: (id, p) =>
    USE_MOCK
      ? mockApi.updateTransaksi(id, p)
      : patch(`/transactions/${id}`, bodyTransaksi(p)),
  remove: (id) =>
    USE_MOCK ? mockApi.deleteTransaksi(id) : del(`/transactions/${id}`),
};

export const dashboardApi = {
  summary: async (params = {}) => {
    const qs = new URLSearchParams();
    if (params.from) qs.set('from', params.from);
    if (params.to) qs.set('to', params.to);
    const query = qs.toString() ? `?${qs.toString()}` : '';

    if (USE_MOCK) {
      const rows = await mockApi.listTransaksi();
      const norm = rows.map(normTransaksi);
      const pemasukan = norm
        .filter((t) => t.jenis === 'masuk')
        .reduce((s, t) => s + t.jumlah, 0);
      const pengeluaran = norm
        .filter((t) => t.jenis === 'keluar')
        .reduce((s, t) => s + t.jumlah, 0);
      return {
        saldo: pemasukan - pengeluaran,
        totalPemasukan: pemasukan,
        totalPengeluaran: pengeluaran,
        jumlahTransaksi: norm.length,
        transaksiTerbaru: norm.slice(0, 5),
      };
    }

    const res = await get(`/dashboard${query}`);
    return res?.data ?? res;
  },
};