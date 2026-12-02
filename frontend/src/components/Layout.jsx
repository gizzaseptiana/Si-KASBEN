
import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { USE_MOCK } from '../config';
import { resetMockDb } from '../services/mockDb';

const MENU = [
  { to: '/', label: 'Dashboard', icon: '▦', end: true },
  { to: '/transaksi', label: 'Transaksi', icon: '⇄' },
  { to: '/kategori', label: 'Kategori', icon: '◈' },
  { to: '/laporan', label: 'Laporan', icon: '▤' },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const keluar = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const resetDemo = () => {
    if (window.confirm('Reset semua data demo ke kondisi awal?')) {
      resetMockDb();
      window.location.reload();
    }
  };

  const namaPengguna = user?.nama || user?.username || 'Pengguna';
  const inisial = namaPengguna.charAt(0).toUpperCase();

  return (
    <div className="app-shell">
      {/* SIDEBAR */}
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="brand">
          <div className="brand-logo">🌿</div>

          <div className="brand-info">
            <strong>Si-KASBEN</strong>
            <small>Kas Bendahara Digital</small>
          </div>
        </div>

        <div className="sidebar-label">MENU UTAMA</div>

        <nav className="menu">
          {MENU.map((m) => (
            <NavLink
              key={m.to}
              to={m.to}
              end={m.end}
              className={({ isActive }) =>
                `menu-item ${isActive ? 'active' : ''}`
              }
              onClick={() => setOpen(false)}
            >
              <span className="menu-icon">{m.icon}</span>
              <span>{m.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* INFORMASI MODE APLIKASI */}
        <div className="sidebar-foot">
          {USE_MOCK && (
            <button
              className="btn btn-ghost btn-sm reset-button"
              onClick={resetDemo}
              type="button"
            >
              <span>↻</span>
              Reset data demo
            </button>
          )}

          <div className="connection-status">
            <span className="status-indicator"></span>
            <small>
              {USE_MOCK
                ? 'Mode demo'
                : 'Terhubung ke backend'}
            </small>
          </div>
        </div>
      </aside>

      {/* BACKDROP MOBILE */}
      {open && (
        <div
          className="backdrop"
          onClick={() => setOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* MAIN CONTENT */}
      <div className="main">
        {/* TOPBAR */}
        <header className="topbar">
          <button
            className="hamburger"
            onClick={() => setOpen(true)}
            aria-label="Buka menu"
            type="button"
          >
            ☰
          </button>

          <div className="topbar-heading">
            <div className="topbar-title">
              Sistem Informasi Kas Bendahara Digital
            </div>
            <small className="topbar-subtitle">
              Kelola keuangan dengan lebih mudah dan teratur
            </small>
          </div>

          <div className="topbar-user">
            <div className="avatar">{inisial}</div>

            <div className="user-meta">
              <strong>{namaPengguna}</strong>
              <small>{user?.role || 'bendahara'}</small>
            </div>

            <button
              className="btn btn-outline btn-sm logout-button"
              onClick={keluar}
              type="button"
            >
              <span>↪</span>
              Keluar
            </button>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <main className="content">
          <Outlet />
        </main>

        <footer className="app-footer">
          <span>© {new Date().getFullYear()} Si-KASBEN</span>
          <span>Sistem Informasi Kas Bendahara Digital</span>
        </footer>
      </div>
    </div>
  );
}
