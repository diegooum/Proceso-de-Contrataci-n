const ACCESS_KEY = 'access_token';
const REFRESH_KEY = 'refresh_token';

/**
 * Devuelve el access token guardado o null si no existe.
 */
export function getAccessToken(): string | null {
  return localStorage.getItem(ACCESS_KEY);
}

/**
 * Devuelve el refresh token guardado o null si no existe.
 */
export function getRefreshToken(): string | null {
  return localStorage.getItem(REFRESH_KEY);
}

/**
 * Guarda los tokens en localStorage.
 * Siempre guarda el accessToken.
 * Si viene refreshToken, lo persiste; si no, elimina cualquier valor previo.
 */
export function setTokens(accessToken: string, refreshToken?: string) {
  localStorage.setItem(ACCESS_KEY, accessToken);
  if (refreshToken) {
    localStorage.setItem(REFRESH_KEY, refreshToken);
  } else {
    localStorage.removeItem(REFRESH_KEY);
  }
}

/**
 * Elimina ambos tokens del almacenamiento local.
 */
export function clearTokens() {
  localStorage.removeItem(ACCESS_KEY);
  localStorage.removeItem(REFRESH_KEY);
}