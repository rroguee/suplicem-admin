export interface AuthSessionData {
  token: string | null;
  refreshToken: string;
  expiresAt: number;
}

// 1. Estado en memoria RAM (inmune a lectura de scripts en disco/localStorage)
let inMemoryToken: string | null = null;
let inMemoryExpiresAt = 0;

const REFRESH_TOKEN_COOKIE = "suplicem_admin_rt";

// Helpers nativos de cookies seguras sin dependencias externas
function setCookie(name: string, value: string, days = 30) {
  if (typeof document === "undefined") return;
  const isSecure = typeof window !== "undefined" && window.location.protocol === "https:";
  const expires = new Date(Date.now() + days * 864e5).toUTCString();
  const secureFlag = isSecure ? "; Secure" : "";
  document.cookie = `${encodeURIComponent(name)}=${encodeURIComponent(value)}; expires=${expires}; path=/; SameSite=Strict${secureFlag}`;
}

function getCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const cookies = document.cookie ? document.cookie.split("; ") : [];
  for (const cookie of cookies) {
    const [k, ...v] = cookie.split("=");
    if (decodeURIComponent(k.trim()) === name) {
      return decodeURIComponent(v.join("="));
    }
  }
  return null;
}

function removeCookie(name: string) {
  if (typeof document === "undefined") return;
  const isSecure = typeof window !== "undefined" && window.location.protocol === "https:";
  const secureFlag = isSecure ? "; Secure" : "";
  document.cookie = `${encodeURIComponent(name)}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; SameSite=Strict${secureFlag}`;
}

/**
 * Guarda la sesión: Token en memoria volátil y Refresh Token en Cookie con SameSite=Strict
 */
export function saveAuthSession(data: {
  token: string;
  refreshToken: string;
  expiresAt: number;
}) {
  inMemoryToken = data.token;
  inMemoryExpiresAt = data.expiresAt;

  if (data.refreshToken) {
    setCookie(REFRESH_TOKEN_COOKIE, data.refreshToken, 30);
  }

  // Eliminar cualquier residuo previo en localStorage
  if (typeof window !== "undefined") {
    localStorage.removeItem("auth");
  }
}

/**
 * Recupera la sesión activa:
 * - Si está en memoria (navegación fluida), retorna el token activo.
 * - Si se recargó la página (F5), recupera el refresh token desde la cookie segura para renovarlo.
 */
export function getAuthSession(): AuthSessionData | null {
  const refreshToken = getCookie(REFRESH_TOKEN_COOKIE);

  if (!inMemoryToken && !refreshToken) {
    return null;
  }

  return {
    token: inMemoryToken,
    refreshToken: refreshToken || "",
    expiresAt: inMemoryExpiresAt,
  };
}

/**
 * Limpieza completa de sesión (Logout)
 */
export function clearAuthSession() {
  inMemoryToken = null;
  inMemoryExpiresAt = 0;
  removeCookie(REFRESH_TOKEN_COOKIE);

  if (typeof window !== "undefined") {
    localStorage.removeItem("auth");
  }
}
