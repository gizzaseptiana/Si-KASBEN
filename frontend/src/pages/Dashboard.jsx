
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { transaksiApi } from '../services/kasbenService';
import StatCard from '../components/StatCard';
import StatusBlock from '../components/StatusBlock';
import {
  rupiah,
  tanggalIndo,
  hitungRingkasan,
  bulanTerakhir,
  kunciBulan,
  namaBulan,
} from '../utils/format';

export default function Dashboard() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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

  const total = useMemo(() => hitungRingkasan(data), [data]);

  const perBulan = useMemo(() => {
    const keys = bulanTerakhir(6);

    return keys.map((k) => {
      const r = hitungRingkasan(
        data.filter((t) => kunciBulan(t.tanggal) === k)
      );

      return {
        key: k,
        label: namaBulan(k),
        masuk: r.masuk,
        keluar: r.keluar,
      };
    });
  }, [data]);

  const maks = Math.max(
    1,
    ...perBulan.flatMap((b) => [b.masuk, b.keluar])
  );

  const terbaru = data.slice(0, 5);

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
    <div className="page dashboard-page">
      {/* Bagian judul halaman */}
      <div className="page-head dashboard-head">
        <div>
          <span className="dashboard-eyebrow">
            RINGKASAN KEUANGAN
          </span>
          <h2>Dashboard</h2>
          <p className="muted">
            Ringkasan kondisi kas.
          </p>
        </div>

        <Link to="/transaksi" className="btn btn-primary dashboard-action">
          <span>＋</span>
          Catat Transaksi
        </Link>
      </div>

      {/* Ringkasan saldo */}
      <div className="stat-grid dashboard-stat-grid">
        <StatCard
          icon="🏦"
          label="Saldo Kas"
          value={rupiah(total.saldo)}
          tone="primary"
          hint="Pemasukan − pengeluaran"
        />

        <StatCard
          icon="↙"
          label="Total Pemasukan"
          value={rupiah(total.masuk)}
          tone="success"
          hint="Akumulasi uang masuk"
        />

        <StatCard
          icon="↗"
          label="Total Pengeluaran"
          value={rupiah(total.keluar)}
          tone="danger"
          hint="Akumulasi uang keluar"
        />

        <StatCard
          icon="▤"
          label="Jumlah Transaksi"
          value={data.length}
          hint="Seluruh periode"
        />
      </div>

      {/* Grafik dan transaksi terbaru */}
      <div className="grid-2 dashboard-content-grid">
        <section className="card dashboard-panel">
          <div className="dashboard-panel-heading">
            <div>
              <span className="panel-eyebrow">STATISTIK KAS</span>
              <h3>Arus Kas</h3>
              <p className="muted">Perbandingan enam bulan terakhir.</p>
            </div>
            <span className="panel-icon">▥</span>
          </div>

          <div className="chart dashboard-chart">
            {perBulan.map((b) => (
              <div className="chart-col" key={b.key}>
                <div className="chart-bars">
                  <div
                    className="bar bar-in"
                    style={{
                      height: `${(b.masuk / maks) * 100}%`,
                    }}
                    title={`Pemasukan ${rupiah(b.masuk)}`}
                  />

                  <div
                    className="bar bar-out"
                    style={{
                      height: `${(b.keluar / maks) * 100}%`,
                    }}
                    title={`Pengeluaran ${rupiah(b.keluar)}`}
                  />
                </div>

                <div className="chart-label">{b.label}</div>
              </div>
            ))}
          </div>

          <div className="legend dashboard-legend">
            <span>
              <i className="dot dot-in" />
              Pemasukan
            </span>
            <span>
              <i className="dot dot-out" />
              Pengeluaran
            </span>
          </div>
        </section>

        <section className="card dashboard-panel">
          <div className="card-head dashboard-panel-heading">
            <div>
              <span className="panel-eyebrow">AKTIVITAS TERBARU</span>
              <h3>Transaksi Terbaru</h3>
              <p className="muted">Lima transaksi terakhir.</p>
            </div>

            <Link to="/transaksi" className="link dashboard-view-all">
              Lihat semua →
            </Link>
          </div>

          {terbaru.length === 0 ? (
            <div className="dashboard-empty">
              <span className="empty-icon">▤</span>
              <strong>Belum ada transaksi</strong>
              <p className="muted">
                Transaksi yang dicatat akan muncul di sini.
              </p>
              <Link to="/transaksi" className="link">
                Tambahkan transaksi →
              </Link>
            </div>
          ) : (
            <ul className="recent dashboard-recent">
              {terbaru.map((t) => (
                <li key={t.id}>
                  <div className="recent-info">
                    <span
                      className={`recent-icon ${
                        t.jenis === 'masuk'
                          ? 'recent-icon-in'
                          : 'recent-icon-out'
                      }`}
                    >
                      {t.jenis === 'masuk' ? '↙' : '↗'}
                    </span>

                    <div className="recent-description">
                      <strong>{t.keterangan || t.kategori}</strong>
                      <small>
                        {tanggalIndo(t.tanggal)} · {t.kategori}
                      </small>
                    </div>
                  </div>

                  <span
                    className={
                      t.jenis === 'masuk' ? 'amt-in' : 'amt-out'
                    }
                  >
                    {t.jenis === 'masuk' ? '+' : '−'}{' '}
                    {rupiah(t.jumlah)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
