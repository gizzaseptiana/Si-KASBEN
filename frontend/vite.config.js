import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// Saat development, semua request ke /api/* diteruskan (proxy) ke backend NestJS.
// Dengan cara ini kamu TIDAK perlu mengatur CORS selama development.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const target = env.VITE_PROXY_TARGET || 'http://localhost:3000';

  return {
    plugins: [react()],
    server: {
      port: 5173,
      proxy: {
        '/api': {
          target,
          changeOrigin: true,
          // Hapus awalan /api sebelum diteruskan ke NestJS.
          // Kalau di NestJS kamu pakai app.setGlobalPrefix('api'), HAPUS baris rewrite ini.
          rewrite: (path) => path.replace(/^\/api/, ''),
        },
      },
    },
  };
});
