
import { useCallback, useEffect, useState } from 'react';
import { kategoriApi } from '../services/kasbenService';
import Modal from '../components/Modal';
import StatusBlock from '../components/StatusBlock';

const KOSONG = {
  nama: '',
  jenis: 'masuk',
};

export default function Kategori() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // State modal dan form
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(KOSONG);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  // Memuat data kategori
  const muat = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      setData(await kategoriApi.list());
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    muat();
  }, [muat]);

  // Membuka modal tambah
  const bukaTambah = () => {
    setForm({ ...KOSONG });
    setFormError('');
    setModal({ mode: 'tambah' });
  };

  // Membuka modal ubah
  const bukaUbah = (k) => {
    setForm({
      nama: k.nama,
      jenis: k.jenis,
    });

    setFormError('');
    setModal({
      mode: 'ubah',
      id: k.id,
    });
  };

  // Menyimpan kategori
  const simpan = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!form.nama.trim()) {
      return setFormError('Nama kategori wajib diisi.');
    }

    setSaving(true);

    try {
      const payload = {
        ...form,
        nama: form.nama.trim(),
      };

      if (modal.mode === 'tambah') {
        await kategoriApi.create(payload);
      } else {
        await kategoriApi.update(modal.id, payload);
      }

      setModal(null);
      await muat();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // Menghapus kategori
  const hapus = async (k) => {
    if (!window.confirm(`Hapus kategori "${k.nama}"?`)) {
      return;
    }

    try {
      await kategoriApi.remove(k.id);
      await muat();
    } catch (err) {
      window.alert(err.message);
    }
  };

  if (loading || error) {
    return (
      <StatusBlock
        loading={loading}
        error={error}
        onRetry={muat}
      />
    );
  }

  // Kelompok kategori
  const grup = [
    {
      jenis: 'masuk',
      judul: 'Kategori Pemasukan',
      deskripsi: 'Kelompok sumber dana yang diterima.',
      badge: 'badge-in',
      icon: '↙',
      warna: 'kategori-masuk',
    },
    {
      jenis: 'keluar',
      judul: 'Kategori Pengeluaran',
      deskripsi: 'Kelompok penggunaan dana kas.',
      badge: 'badge-out',
      icon: '↗',
      warna: 'kategori-keluar',
    },
  ];

  const totalMasuk = data.filter(
    (k) => k.jenis === 'masuk'
  ).length;

  const totalKeluar = data.filter(
    (k) => k.jenis === 'keluar'
  ).length;

  return (
    <div className="page kategori-page">

      {/* Judul halaman */}
      <div className="page-head kategori-head">
        <div>
          <span className="dashboard-eyebrow">
            PENGELOMPOKAN KEUANGAN
          </span>

          <h2>Kategori</h2>

          <p className="muted">
            Kelompokkan transaksi agar pencatatan dan laporan kas lebih rapi.
          </p>
        </div>

        <button
          className="btn btn-primary kategori-add-button"
          onClick={bukaTambah}
        >
          <span>＋</span> Tambah Kategori
        </button>
      </div>

      {/* Ringkasan kategori */}
      <div className="kategori-summary">
        <div className="kategori-summary-card">
          <span className="kategori-summary-icon kategori-icon-all">
            ◈
          </span>

          <div>
            <span className="kategori-summary-label">
              Total Kategori
            </span>
            <strong>{data.length}</strong>
          </div>
        </div>

        <div className="kategori-summary-card">
          <span className="kategori-summary-icon kategori-icon-in">
            ↙
          </span>

          <div>
            <span className="kategori-summary-label">
              Kategori Pemasukan
            </span>
            <strong>{totalMasuk}</strong>
          </div>
        </div>

        <div className="kategori-summary-card">
          <span className="kategori-summary-icon kategori-icon-out">
            ↗
          </span>

          <div>
            <span className="kategori-summary-label">
              Kategori Pengeluaran
            </span>
            <strong>{totalKeluar}</strong>
          </div>
        </div>
      </div>

      {/* Daftar kategori */}
      <div className="grid-2 kategori-grid">
        {grup.map((g) => {
          const items = data.filter(
            (k) => k.jenis === g.jenis
          );

          return (
            <section
              className={`card kategori-panel ${g.warna}`}
              key={g.jenis}
            >
              <div className="kategori-panel-heading">
                <div className="kategori-heading-left">
                  <span className="kategori-type-icon">
                    {g.icon}
                  </span>

                  <div>
                    <h3>{g.judul}</h3>
                    <p>{g.deskripsi}</p>
                  </div>
                </div>

                <span className="kategori-count">
                  {items.length} kategori
                </span>
              </div>

              {items.length === 0 ? (
                <div className="kategori-empty">
                  <span className="kategori-empty-icon">
                    ◈
                  </span>

                  <strong>Belum ada kategori</strong>

                  <p>
                    Tambahkan kategori {g.jenis === 'masuk'
                      ? 'pemasukan'
                      : 'pengeluaran'} untuk mulai mengelompokkan transaksi.
                  </p>

                  <button
                    className="link kategori-empty-action"
                    onClick={bukaTambah}
                  >
                    + Tambah kategori
                  </button>
                </div>
              ) : (
                <ul className="list kategori-list">
                  {items.map((k) => (
                    <li key={k.id}>
                      <div className="kategori-item-info">
                        <span className="kategori-item-icon">
                          ◈
                        </span>

                        <div className="kategori-item-name">
                          <strong>{k.nama}</strong>
                          <span className={`badge ${g.badge}`}>
                            {g.jenis === 'masuk'
                              ? 'Pemasukan'
                              : 'Pengeluaran'}
                          </span>
                        </div>
                      </div>

                      <div className="actions kategori-item-actions">
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => bukaUbah(k)}
                          title="Ubah kategori"
                        >
                          ✎ Ubah
                        </button>

                        <button
                          className="btn btn-danger-ghost btn-sm"
                          onClick={() => hapus(k)}
                          title="Hapus kategori"
                        >
                          × Hapus
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          );
        })}
      </div>

      {/* Modal tambah dan ubah kategori */}
      {modal && (
        <Modal
          title={
            modal.mode === 'tambah'
              ? 'Tambah Kategori'
              : 'Ubah Kategori'
          }
          onClose={() => setModal(null)}
        >
          <form onSubmit={simpan} className="form kategori-form">

            {formError && (
              <div className="alert alert-error" role="alert">
                {formError}
              </div>
            )}

            <div className="kategori-form-intro">
              <span className="kategori-form-icon">◈</span>
              <p>
                {modal.mode === 'tambah'
                  ? 'Buat kategori baru untuk mengelompokkan transaksi kas.'
                  : 'Perbarui informasi kategori yang sudah tersedia.'}
              </p>
            </div>

            <label className="field">
              <span>Nama Kategori</span>

              <input
                value={form.nama}
                onChange={(e) =>
                  setForm({
                    ...form,
                    nama: e.target.value,
                  })
                }
                placeholder="Contoh: Iuran Anggota"
                autoFocus
                required
              />
            </label>

            <label className="field">
              <span>Jenis Kategori</span>

              <select
                value={form.jenis}
                onChange={(e) =>
                  setForm({
                    ...form,
                    jenis: e.target.value,
                  })
                }
              >
                <option value="masuk">Pemasukan</option>
                <option value="keluar">Pengeluaran</option>
              </select>
            </label>

            <div className="kategori-type-preview">
              <span className="kategori-preview-label">
                Jenis yang dipilih
              </span>

              <span
                className={`badge ${
                  form.jenis === 'masuk'
                    ? 'badge-in'
                    : 'badge-out'
                }`}
              >
                {form.jenis === 'masuk'
                  ? '↙ Pemasukan'
                  : '↗ Pengeluaran'}
              </span>
            </div>

            <div className="modal-actions kategori-modal-actions">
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
                {saving ? 'Menyimpan...' : 'Simpan Kategori'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
