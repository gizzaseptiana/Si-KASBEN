const pad = (n) => String(n).padStart(2, '0');

export const rupiah = (n) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(n) || 0);

// '2026-12-01' -> '01 Des 2026'
export const tanggalIndo = (iso) => {
  if (!iso) return '-';
  const d = new Date(`${String(iso).slice(0, 10)}T00:00:00`);
  return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
};

// Tanggal hari ini (zona waktu lokal) format YYYY-MM-DD
export const hariIni = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

// '2026-12-01' -> '2026-12'
export const kunciBulan = (iso) => String(iso).slice(0, 7);

// '2026-12' -> 'Des 2026'
export const namaBulan = (key) => {
  const [y, m] = key.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('id-ID', { month: 'short', year: 'numeric' });
};

// Daftar N kunci bulan terakhir (termasuk bulan ini), urut dari lama ke baru
export const bulanTerakhir = (n = 6) => {
  const now = new Date();
  const out = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    out.push(`${d.getFullYear()}-${pad(d.getMonth() + 1)}`);
  }
  return out;
};

// Cek apakah jenis transaksi termasuk pemasukan (mendukung 'PEMASUKAN' & 'masuk')
export const isPemasukan = (t) => {
  const raw = String(t?.type ?? t?.jenis ?? '').toUpperCase();
  return raw === 'PEMASUKAN' || raw === 'MASUK' || raw === 'INCOME';
};

// Hitung total pemasukan, pengeluaran, dan saldo dari daftar transaksi
export const hitungRingkasan = (list) => {
  let masuk = 0;
  let keluar = 0;
  for (const t of list || []) {
    const nominal = Number(t?.amount ?? t?.jumlah) || 0;
    if (isPemasukan(t)) masuk += nominal;
    else keluar += nominal;
  }
  return { masuk, keluar, saldo: masuk - keluar };
};