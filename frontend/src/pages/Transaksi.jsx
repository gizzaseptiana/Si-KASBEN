
import { useCallback, useEffect, useMemo, useState } from 'react';
import { transaksiApi, kategoriApi } from '../services/kasbenService';
import Modal from '../components/Modal';
import StatusBlock from '../components/StatusBlock';
import {
  rupiah,
  tanggalIndo,
  hariIni,
  hitungRingkasan,
  kunciBulan,
} from '../utils/format';
import { exportCsv } from '../utils/exportCsv';

const KOSONG = {
  tanggal: hariIni(),
  jenis: 'masuk',
  kategoriId: '',
  keterangan: '',
  jumlah: '',
};

export default function Transaksi() {
  const [data, setData] = useState([]);
  const [kategori, setKategori] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filter transaksi
  const [cari, setCari] = useState('');
  const [fJenis, setFJenis] = useState('semua');
  const [fBulan, setFBulan] = useState('');

  // Modal tambah dan ubah transaksi
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(KOSONG);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  // Memuat data transaksi dan kategori
  const muat = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const [t, k] = await Promise.all([
        transaksiApi.list(),
        kategoriApi.list(),
      ]);

      setData(t);
      setKategori(k);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    muat();
  }, [muat]);

  // Filter data transaksi
  const tersaring = useMemo(() => {
    const q = cari.trim().toLowerCase();

    return data.filter((t) => {
      if (fJenis !== 'semua' && t.jenis !== fJenis) {
        return false;
      }

      if (fBulan && kunciBulan(t.tanggal) !== fBulan) {
        return false;
      }

      if (
        q &&
        !`${t.keterangan} ${t.kategori}`.toLowerCase().includes(q)
      ) {
        return false;
      }

      return true;
    });
  }, [data, cari, fJenis, fBulan]);

  // Ringkasan berdasarkan data yang sudah difilter
  const ringkas = useMemo(
    () => hitungRingkasan(tersaring),
    [tersaring]
  );

  // Kategori menyesuaikan jenis transaksi
  const kategoriSesuai = kategori.filter(
    (k) => k.jenis === form.jenis
  );

  // Membuka modal tambah
  const bukaTambah = () => {
    setForm({ ...KOSONG, tanggal: hariIni() });
    setFormError('');
    setModal({ mode: 'tambah' });
  };

  // Membuka modal ubah
  const bukaUbah = (t) => {
    setForm({
      tanggal: t.tanggal,
      jenis: t.jenis,
      kategoriId: String(t.kategoriId ?? ''),
      keterangan: t.keterangan,
      jumlah: String(t.jumlah),
    });

    setFormError('');
    setModal({ mode: 'ubah', id: t.id });
  };

  // Mengubah nilai form
  const ubahField = (name, value) => {
    setForm((f) => {
      const next = { ...f, [name]: value };

      if (name === 'jenis') {
        next.kategoriId = '';
      }

      return next;
    });
  };

  // Menyimpan transaksi baru atau hasil perubahan
  const simpan = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!form.kategoriId) {
      return setFormError('Pilih kategori terlebih dahulu.');
    }

    if (!(Number(form.jumlah) > 0)) {
      return setFormError('Jumlah harus lebih dari 0.');
    }

    setSaving(true);

    try {
      if (modal.mode === 'tambah') {
        await transaksiApi.create(form);
      } else {
        await transaksiApi.update(modal.id, form);
      }

      setModal(null);
      await muat();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // Menghapus transaksi
  const hapus = async (t) => {
    if (
      !window.confirm(
        `Hapus transaksi "${t.keterangan || t.kategori}" sebesar ${rupiah(t.jumlah)}?`
      )
    ) {
      return;
    }

    try {
      await transaksiApi.remove(t.id);
      await muat();
    } catch (err) {
      window.alert(err.message);
    }
  };

  // Mengekspor data ke CSV
  const ekspor = () =>
    exportCsv(`transaksi-kas-${hariIni()}.csv`, tersaring, [
      { header: 'Tanggal', value: (t) => t.tanggal },
      {
        header: 'Jenis',
        value: (t) =>
          t.jenis === 'masuk' ? 'Pemasukan' : 'Pengeluaran',
      },
      { header: 'Kategori', value: (t) => t.kategori },
      { header: 'Keterangan', value: (t) => t.keterangan },
      { header: 'Jumlah', value: (t) => t.jumlah },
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
    <div className="page transaksi-page">

      {/* Judul dan tombol utama */}
      <div className="page-head transaksi-head">
        <div>
          <span className="dashboard-eyebrow">
            PENGELOLAAN KEUANGAN
          </span>
          <h2>Transaksi Kas</h2>
          <p className="muted">
            Catat dan kelola seluruh pemasukan serta pengeluaran organisasi.
          </p>
        </div>

        <div className="actions transaksi-actions">
          <button
            className="btn btn-outline"
            onClick={ekspor}
            disabled={tersaring.length === 0}
          >
            <span>↓</span> Ekspor CSV
          </button>

          <button
            className="btn btn-primary"
            onClick={bukaTambah}
          >
            <span>＋</span> Tambah Transaksi
          </button>
        </div>
      </div>

      {/* Filter transaksi */}
      <section className="card transaksi-filter-card">
        <div className="transaksi-section-heading">
          <div>
            <h3>Filter Transaksi</h3>
            <p className="muted">
              Temukan transaksi berdasarkan kata kunci, jenis, atau bulan.
            </p>
          </div>
          <span className="filter-icon">⌕</span>
        </div>

        <div className="filters transaksi-filters">
          <div className="transaksi-filter-field search-field">
            <label htmlFor="cari-transaksi">Pencarian</label>
            <input
              id="cari-transaksi"
              className="input"
              placeholder="Cari keterangan atau kategori..."
              value={cari}
              onChange={(e) => setCari(e.target.value)}
            />
          </div>

          <div className="transaksi-filter-field">
            <label htmlFor="jenis-transaksi">Jenis Transaksi</label>
            <select
              id="jenis-transaksi"
              className="input"
              value={fJenis}
              onChange={(e) => setFJenis(e.target.value)}
            >
              <option value="semua">Semua jenis</option>
              <option value="masuk">Pemasukan</option>
              <option value="keluar">Pengeluaran</option>
            </select>
          </div>

          <div className="transaksi-filter-field">
            <label htmlFor="bulan-transaksi">Bulan</label>
            <input
              id="bulan-transaksi"
              className="input"
              type="month"
              value={fBulan}
              onChange={(e) => setFBulan(e.target.value)}
            />
          </div>

          {(cari || fJenis !== 'semua' || fBulan) && (
            <button
              className="btn btn-ghost btn-sm reset-filter"
              onClick={() => {
                setCari('');
                setFJenis('semua');
                setFBulan('');
              }}
            >
              × Reset Filter
            </button>
          )}
        </div>
      </section>

      {/* Ringkasan transaksi */}
      <div className="transaksi-summary-grid">
        <div className="transaksi-summary-item summary-in">
          <span className="summary-icon">↙</span>
          <div>
            <span className="summary-label">Total Pemasukan</span>
            <strong>{rupiah(ringkas.masuk)}</strong>
          </div>
        </div>

        <div className="transaksi-summary-item summary-out">
          <span className="summary-icon">↗</span>
          <div>
            <span className="summary-label">Total Pengeluaran</span>
            <strong>{rupiah(ringkas.keluar)}</strong>
          </div>
        </div>

        <div className="transaksi-summary-item summary-balance">
          <span className="summary-icon">＝</span>
          <div>
            <span className="summary-label">Selisih</span>
            <strong>{rupiah(ringkas.saldo)}</strong>
          </div>
        </div>
      </div>

      {/* Tabel transaksi */}
      <section className="card transaksi-table-card">
        <div className="transaksi-section-heading table-heading">
          <div>
            <h3>Daftar Transaksi</h3>
            <p className="muted">
              Menampilkan {tersaring.length} transaksi
              {tersaring.length !== data.length
                ? ` dari ${data.length} data`
                : ''}
            </p>
          </div>

          <span className="transaction-count">
            {tersaring.length} Data
          </span>
        </div>

        <div className="table-wrap transaksi-table-wrap">
          <table className="table transaksi-table">
            <thead>
              <tr>
                <th>Tanggal</th>
                <th>Kategori</th>
                <th>Keterangan</th>
                <th className="num">Jumlah</th>
                <th className="col-aksi">Aksi</th>
              </tr>
            </thead>

            <tbody>
              {tersaring.length === 0 ? (
                <tr>
                  <td colSpan={5} className="empty transaksi-empty">
                    <div className="empty-content">
                      <span>▤</span>
                      <strong>Tidak ada transaksi</strong>
                      <p>
                        Belum ada data yang sesuai dengan pencarian atau filter.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                tersaring.map((t) => (
                  <tr key={t.id}>
                    <td className="transaction-date">
                      {tanggalIndo(t.tanggal)}
                    </td>

                    <td>
                      <span
                        className={`badge ${
                          t.jenis === 'masuk'
                            ? 'badge-in'
                            : 'badge-out'
                        }`}
                      >
                        {t.kategori}
                      </span>
                    </td>

                    <td className="transaction-note">
                      {t.keterangan || '-'}
                    </td>

                    <td
                      className={`num ${
                        t.jenis === 'masuk'
                          ? 'amt-in'
                          : 'amt-out'
                      }`}
                    >
                      {t.jenis === 'masuk' ? '+' : '−'}{' '}
                      {rupiah(t.jumlah)}
                    </td>

                    <td className="col-aksi transaction-actions-cell">
                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={() => bukaUbah(t)}
                        title="Ubah transaksi"
                      >
                        ✎ Ubah
                      </button>

                      <button
                        className="btn btn-danger-ghost btn-sm"
                        onClick={() => hapus(t)}
                        title="Hapus transaksi"
                      >
                        × Hapus
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Modal tambah dan ubah */}
      {modal && (
        <Modal
          title={
            modal.mode === 'tambah'
              ? 'Tambah Transaksi'
              : 'Ubah Transaksi'
          }
          onClose={() => setModal(null)}
        >
          <form onSubmit={simpan} className="form transaksi-form">

            {formError && (
              <div className="alert alert-error" role="alert">
                {formError}
              </div>
            )}

            <div className="form-intro">
              <p>
                Lengkapi informasi transaksi kas pada kolom berikut.
              </p>
            </div>

            <div className="segmented transaksi-segmented">
              <button
                type="button"
                className={form.jenis === 'masuk' ? 'on in' : ''}
                onClick={() => ubahField('jenis', 'masuk')}
              >
                ↙ Pemasukan
              </button>

              <button
                type="button"
                className={form.jenis === 'keluar' ? 'on out' : ''}
                onClick={() => ubahField('jenis', 'keluar')}
              >
                ↗ Pengeluaran
              </button>
            </div>

            <label className="field">
              <span>Tanggal Transaksi</span>
              <input
                type="date"
                value={form.tanggal}
                onChange={(e) =>
                  ubahField('tanggal', e.target.value)
                }
                required
              />
            </label>

            <label className="field">
              <span>Kategori</span>
              <select
                value={form.kategoriId}
                onChange={(e) =>
                  ubahField('kategoriId', e.target.value)
                }
                required
              >
                <option value="">— Pilih kategori —</option>

                {kategoriSesuai.map((k) => (
                  <option key={k.id} value={k.id}>
                    {k.nama}
                  </option>
                ))}
              </select>

              {kategoriSesuai.length === 0 && (
                <small className="hint">
                  Belum ada kategori untuk jenis ini. Tambahkan terlebih
                  dahulu melalui menu Kategori.
                </small>
              )}
            </label>

            <label className="field">
              <span>Jumlah Transaksi (Rp)</span>
              <input
                type="number"
                min="1"
                step="1"
                inputMode="numeric"
                value={form.jumlah}
                onChange={(e) =>
                  ubahField('jumlah', e.target.value)
                }
                placeholder="Contoh: 50000"
                required
              />
            </label>

            <label className="field">
              <span>Keterangan</span>
              <textarea
                rows={3}
                value={form.keterangan}
                onChange={(e) =>
                  ubahField('keterangan', e.target.value)
                }
                placeholder="Tuliskan keterangan transaksi..."
              />
            </label>

            <div className="modal-actions transaksi-modal-actions">
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setModal(null)}
                disabled={saving}
              >
                Batal
              </button>

              <button
                className="btn btn-primary"
                disabled={saving}
              >
                {saving ? 'Menyimpan...' : 'Simpan Transaksi'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
