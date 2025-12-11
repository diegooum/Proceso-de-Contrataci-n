import axios from 'axios';
import { getAccessToken, getRefreshToken, setTokens, clearTokens } from './authStorage';

// Instancia preconfigurada de Axios que usará TODO el frontend.
export const api = axios.create({
  // Asegúrate de que esta URL coincida con tu backend (normalmente localhost:3000)
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
  timeout: 10_000,
});

/**
 * INTERCEPTOR DE REQUEST
 * Antes de enviar cada request:
 * Lee el access token y lo agrega al header Authorization.
 */
api.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Flags globales para coordinar el flujo de refresh
let isRefreshing = false;
let refreshPromise: Promise<void> | null = null;

/**
 * INTERCEPTOR DE RESPONSE
 * Maneja el error 401 intentando refrescar el token.
 */
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error.response?.status;
    const originalRequest = error.config as any;

    // Si no es 401 o ya fue reintentado, lanzar error.
    if (status !== 401 || originalRequest?._retry) {
      return Promise.reject(error);
    }

    const refreshToken = getRefreshToken();
    if (!refreshToken) {
      clearTokens();
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      if (!isRefreshing) {
        isRefreshing = true;
        refreshPromise = (async () => {
          // Llamamos al endpoint de refresh que creamos en el backend
          const { data } = await axios.post(
            `${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/auth/refresh`,
            { refresh_token: refreshToken }
          );
          setTokens(data.access_token, data.refresh_token);
        })();

        await refreshPromise;
        isRefreshing = false;
      } else if (refreshPromise) {
        await refreshPromise;
      }

      // Reintentamos el request original con el nuevo token
      const newAccessToken = getAccessToken();
      if (newAccessToken) {
        originalRequest.headers = originalRequest.headers ?? {};
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return api(originalRequest);
      }
    } catch (e) {
      // Si falla el refresh, cerramos sesión forzosamente
      clearTokens();
      isRefreshing = false;
      refreshPromise = null;
      return Promise.reject(e);
    }
  }
);