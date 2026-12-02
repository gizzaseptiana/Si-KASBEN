
import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { USE_MOCK, LOGIN_FIELD } from '../config';

export default function Login() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [username, setUsername] = useState(USE_MOCK ? 'admin' : '');
  const [password, setPassword] = useState(USE_MOCK ? 'admin123' : '');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(username, password);
      navigate(location.state?.from?.pathname || '/', {
        replace: true,
      });
    } catch (err) {
      setError(err.message || 'Login gagal. Silakan coba kembali.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-decoration decoration-one"></div>
      <div className="login-decoration decoration-two"></div>

      <form className="login-card" onSubmit={submit}>
        {/* LOGO DAN IDENTITAS */}
        <div className="login-brand">
          <div className="login-logo">
            🌿
          </div>

          <div className="login-brand-name">
            <h1>Si-KASBEN</h1>
            <span>Kas Bendahara Digital</span>
          </div>
        </div>

        {/* JUDUL */}
        <div className="login-heading">
          <h2>Selamat Datang!</h2>
          <p>
            Silakan masuk untuk mengelola informasi
            dan keuangan kas Anda.
          </p>
        </div>

        {/* PESAN ERROR */}
        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        {/* INPUT USERNAME / EMAIL */}
        <label className="field login-field">
          <span>
            {LOGIN_FIELD === 'email' ? 'Alamat Email' : 'Username'}
          </span>

          <div className="login-input-wrapper">
            <span className="login-input-icon">👤</span>

            <input
              type={LOGIN_FIELD === 'email' ? 'email' : 'text'}
              placeholder={
                LOGIN_FIELD === 'email'
                  ? 'Masukkan email Anda'
                  : 'Masukkan username Anda'
              }
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              autoFocus
              autoComplete="username"
            />
          </div>
        </label>

        {/* INPUT PASSWORD */}
        <label className="field login-field">
          <span>Password</span>

          <div className="login-input-wrapper">
            <span className="login-input-icon">🔒</span>

            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="Masukkan password Anda"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
            />

            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={
                showPassword ? 'Sembunyikan password' : 'Tampilkan password'
              }
            >
              {showPassword ? 'Sembunyikan' : 'Lihat'}
            </button>
          </div>
        </label>

        {/* TOMBOL LOGIN */}
        <button
          className="btn btn-primary btn-block login-submit"
          type="submit"
          disabled={loading}
        >
          {loading ? 'Memproses...' : 'Masuk ke Dashboard'}
          {!loading && <span>→</span>}
        </button>

        {/* INFORMASI DEMO */}
        {USE_MOCK && (
          <div className="demo-info">
            <div className="demo-info-title">
              <span>ℹ</span>
              Informasi akun demo
            </div>

            <p>
              Username: <code>admin</code>
            </p>
            <p>
              Password: <code>admin123</code>
            </p>
          </div>
        )}

        {/* FOOTER */}
        <div className="login-footer">
          <span>© {new Date().getFullYear()} Si-KASBEN</span>
          <span>Kelola kas dengan lebih mudah dan teratur</span>
        </div>
      </form>
    </div>
  );
}
