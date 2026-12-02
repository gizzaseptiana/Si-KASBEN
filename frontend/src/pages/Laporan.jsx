
import { useCallback, useEffect, useMemo, useState } from 'react';
import { transaksiApi } from '../services/kasbenService';
import StatusBlock from '../components/StatusBlock';
import {
  rupiah,
  tanggalIndo,
  hitungRingkasan,
  hariIni,
} from '../utils/format';
import { exportCsv } from '../utils/exportCsv';

const awalBulan = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`;
};

export default function Laporan() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [dari, setDari] = useState(awalBulan());
  const [sampai, setSampai] = useState(hariIni());

  const muat = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      setData(await transaksiApi.list());
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    muat();
  }, [muat]);

  // Saldo awal: seluruh transaksi sebelum tanggal awal laporan
  const saldoAwal = useMemo(
    () => hitungRingkasan(data.filter((t) => t.tanggal < dari)).saldo,
    [data, dari]
  );

  // Transaksi sesuai periode laporan
  const periode = useMemo(
    () =>
      data
        .filter((t) => t.tanggal >= dari && t.tanggal <= sampai)
        .sort(
          (a, b) =>
            a.tanggal.localeCompare(b.tanggal) || a.id - b.id
        ),
    [data, dari, sampai]
  );

  const ringkas = useMemo(
    () => hitungRingkasan(periode),
    [periode]
  );

  const saldoAkhir = saldoAwal + ringkas.saldo;

  // Rekap transaksi berdasarkan kategori
  const rekap = useMemo(() => {
    const map = new Map();

    for (const t of periode) {
      const key = `${t.jenis}|${t.kategori}`;
      const cur = map.get(key) || {
        jenis: t.jenis,
        kategori: t.kategori,
        total: 0,
        jumlah: 0,
      };

      cur.total += t.jumlah;
      cur.jumlah += 1;
      map.set(key, cur);
    }

    return [...map.values()].sort((a, b) => b.total - a.total);
  }, [periode]);

  // Buku kas dengan saldo berjalan
  const bukuKas = useMemo(() => {
    let saldo = saldoAwal;

    return periode.map((t) => {
      saldo += t.jenis === 'masuk' ? t.jumlah : -t.jumlah;
      return { ...t, saldo };
    });
  }, [periode, saldoAwal]);

  // Ekspor laporan ke CSV
  const ekspor = () =>
    exportCsv(`laporan-kas-${dari}_sd_${sampai}.csv`, bukuKas, [
      { header: 'Tanggal', value: (t) => t.tanggal },
      { header: 'Kategori', value: (t) => t.kategori },
      { header: 'Keterangan', value: (t) => t.keterangan },
      {
        header: 'Pemasukan',
        value: (t) => (t.jenis === 'masuk' ? t.jumlah : ''),
      },
      {
        header: 'Pengeluaran',
        value: (t) => (t.jenis === 'keluar' ? t.jumlah : ''),
      },
      { header: 'Saldo', value: (t) => t.saldo },
    ]);

  if (loading || error) {
    return (
      <StatusBlock
        loading={loading}
        error={error}
        onRetry={muat}
      />
    );
  }

  return (
    <div className="page laporan-page">
      {/* Header halaman */}
      <div className="page-head laporan-header no-print">
        <div>
          <span className="page-eyebrow">RINGKASAN KEUANGAN</span>
          <h2>Laporan Keuangan</h2>
          <p className="muted">
            Pantau pemasukan, pengeluaran, dan saldo kas berdasarkan periode.
          </p>
        </div>

        <div className="actions laporan-actions">
          <button
            className="btn btn-outline"
            onClick={ekspor}
            disabled={bukuKas.length === 0}
          >
            <span>↓</span> Ekspor CSV
          </button>

          <button
            className="btn btn-primary"
            onClick={() => window.print()}
          >
            <span>▤</span> Cetak Laporan
          </button>
        </div>
      </div>

      {/* Filter periode */}
      <div className="card laporan-filter no-print">
        <div className="filter-heading">
          <div className="filter-icon">▦</div>
          <div>
            <h3>Periode Laporan</h3>
            <p>Pilih rentang tanggal transaksi yang ingin ditampilkan.</p>
          </div>
        </div>

        <div className="filter-inputs">
          <label className="field">
            <span>Dari tanggal</span>
            <input
              type="date"
              value={dari}
              max={sampai}
              onChange={(e) => setDari(e.target.value)}
            />
          </label>

          <div className="filter-separator">sampai</div>

          <label className="field">
            <span>Sampai tanggal</span>
            <input
              type="date"
              value={sampai}
              min={dari}
              onChange={(e) => setSampai(e.target.value)}
            />
          </label>
        </div>
      </div>

      {/* Judul untuk cetak */}
      <div className="print-title">
        <h2>Laporan Kas Bendahara</h2>
        <p>
          Periode {tanggalIndo(dari)} s.d. {tanggalIndo(sampai)}
        </p>
      </div>

      {/* Ringkasan keuangan */}
      <div className="laporan-summary">
        <div className="laporan-stat">
          <div className="laporan-stat-top">
            <span className="laporan-stat-icon icon-neutral">◷</span>
            <span className="laporan-stat-caption">Saldo Awal</span>
          </div>
          <div className="laporan-stat-value">{rupiah(saldoAwal)}</div>
          <p>Saldo sebelum periode</p>
        </div>

        <div className="laporan-stat">
          <div className="laporan-stat-top">
            <span className="laporan-stat-icon icon-income">↗</span>
            <span className="laporan-stat-caption">Pemasukan</span>
          </div>
          <div className="laporan-stat-value income-text">
            {rupiah(ringkas.masuk)}
          </div>
          <p>Total uang masuk</p>
        </div>

        <div className="laporan-stat">
          <div className="laporan-stat-top">
            <span className="laporan-stat-icon icon-expense">↘</span>
            <span className="laporan-stat-caption">Pengeluaran</span>
          </div>
          <div className="laporan-stat-value expense-text">
            {rupiah(ringkas.keluar)}
          </div>
          <p>Total uang keluar</p>
        </div>

        <div className="laporan-stat">
          <div className="laporan-stat-top">
            <span className="laporan-stat-icon icon-balance">◈</span>
            <span className="laporan-stat-caption">Saldo Akhir</span>
          </div>
          <div className="laporan-stat-value balance-text">
            {rupiah(saldoAkhir)}
          </div>
          <p>Saldo setelah periode</p>
        </div>
      </div>

      {/* Rekap kategori */}
      <section className="card laporan-section">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">ANALISIS TRANSAKSI</span>
            <h3>Rekap per Kategori</h3>
            <p>Rincian jumlah transaksi berdasarkan kategori keuangan.</p>
          </div>

          <span className="section-count">
            {rekap.length} kategori
          </span>
        </div>

        {rekap.length === 0 ? (
          <div className="laporan-empty">
            <span>▤</span>
            <strong>Belum ada data laporan</strong>
            <p>Tidak ada transaksi pada periode yang dipilih.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="table laporan-table">
              <thead>
                <tr>
                  <th>Kategori</th>
                  <th>Jenis</th>
                  <th className="num">Transaksi</th>
                  <th className="num">Total</th>
                </tr>
              </thead>

              <tbody>
                {rekap.map((r) => (
                  <tr key={`${r.jenis}-${r.kategori}`}>
                    <td>
                      <strong>{r.kategori}</strong>
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          r.jenis === 'masuk' ? 'badge-in' : 'badge-out'
                        }`}
                      >
                        {r.jenis === 'masuk' ? 'Pemasukan' : 'Pengeluaran'}
                      </span>
                    </td>
                    <td className="num">{r.jumlah}</td>
                    <td
                      className={`num ${
                        r.jenis === 'masuk' ? 'amt-in' : 'amt-out'
                      }`}
                    >
                      {rupiah(r.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Buku kas */}
      <section className="card laporan-section buku-kas-section">
        <div className="section-heading">
          <div>
            <span className="section-eyebrow">CATATAN KEUANGAN</span>
            <h3>Buku Kas</h3>
            <p>Catatan seluruh transaksi beserta perubahan saldo berjalan.</p>
          </div>

          <span className="section-count">
            {periode.length} transaksi
          </span>
        </div>

        <div className="table-wrap">
          <table className="table laporan-table buku-kas-table">
            <thead>
              <tr>
                <th>Tanggal</th>
                <th>Kategori</th>
                <th>Keterangan</th>
                <th className="num">Masuk</th>
                <th className="num">Keluar</th>
                <th className="num">Saldo</th>
              </tr>
            </thead>

            <tbody>
              <tr className="row-muted">
                <td colSpan={5}>
                  <strong>Saldo awal periode</strong>
                </td>
                <td className="num">
                  <strong>{rupiah(saldoAwal)}</strong>
                </td>
              </tr>

              {bukuKas.map((t) => (
                <tr key={t.id}>
                  <td>{tanggalIndo(t.tanggal)}</td>
                  <td>{t.kategori}</td>
                  <td>{t.keterangan || '-'}</td>
                  <td className="num amt-in">
                    {t.jenis === 'masuk' ? rupiah(t.jumlah) : ''}
                  </td>
                  <td className="num amt-out">
                    {t.jenis === 'keluar' ? rupiah(t.jumlah) : ''}
                  </td>
                  <td className="num">
                    <strong>{rupiah(t.saldo)}</strong>
                  </td>
                </tr>
              ))}

              {bukuKas.length === 0 && (
                <tr>
                  <td colSpan={6}>
                    <div className="table-empty">
                      Tidak ada transaksi pada periode ini.
                    </div>
                  </td>
                </tr>
              )}

              <tr className="row-total">
                <td colSpan={3}>
                  <strong>Total periode</strong>
                </td>
                <td className="num amt-in">
                  <strong>{rupiah(ringkas.masuk)}</strong>
                </td>
                <td className="num amt-out">
                  <strong>{rupiah(ringkas.keluar)}</strong>
                </td>
                <td className="num">
                  <strong>{rupiah(saldoAkhir)}</strong>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <div className="laporan-note no-print">
        <span>ⓘ</span>
        <p>
          Laporan dihitung berdasarkan transaksi yang tercatat dalam sistem
          pada rentang tanggal yang dipilih.
        </p>
      </div>
    </div>
  );
}
