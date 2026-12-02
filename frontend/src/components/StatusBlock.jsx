// Penampil status loading / error yang dipakai di banyak halaman.
export default function StatusBlock({ loading, error, onRetry }) {
  if (loading) return <div className="status-block">Memuat data…</div>;
  if (error) {
    return (
      <div className="status-block error">
        <p>⚠️ {error}</p>
        {onRetry && (
          <button className="btn btn-outline btn-sm" onClick={onRetry}>
            Coba lagi
          </button>
        )}
      </div>
    );
  }
  return null;
}
