// ─── Axios Client ─────────────────────────────────────────────────────────────
// Attaches a fresh Firebase ID token to every request.
// Firebase handles token refresh automatically.

import axios from 'axios';
import type { InternalAxiosRequestConfig } from 'axios';
import { API_BASE_URL } from '@/utils/constants';
import { getCurrentIdToken } from '@/lib/api/auth.api';
import { getAuthStore } from '@/store/authStore';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15_000,
});

// ─── Request Interceptor ──────────────────────────────────────────────────────
// Fetch a fresh ID token from Firebase before every request.
// Firebase caches and auto-refreshes the token — no manual refresh needed.

apiClient.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    const token = await getCurrentIdToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error: unknown) => Promise.reject(error),
);

// ─── Response Interceptor ─────────────────────────────────────────────────────
// On 401, clear local auth state and redirect to login.

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      getAuthStore().logout();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  },
);
