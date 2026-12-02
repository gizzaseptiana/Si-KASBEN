// Konfigurasi global frontend. Nilainya dibaca dari file .env (awalan VITE_).
export const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false';
export const API_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');
export const LOGIN_FIELD = import.meta.env.VITE_LOGIN_FIELD || 'username';

export const TOKEN_KEY = 'kasben_token';
export const USER_KEY = 'kasben_user';
