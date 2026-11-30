// utils/refreshToken.ts
import axios from "axios";
import { getAuthSession, saveAuthSession } from "./authStorage";

const API_URL = process.env.NEXT_PUBLIC_API_URL
  ? `${process.env.NEXT_PUBLIC_API_URL}/auth/refresh-token`
  : "http://localhost:3000/api/auth/refresh-token";

let refreshPromise: Promise<string | null> | null = null;

export async function getValidToken(): Promise<string | null> {
  const session = getAuthSession();

  if (!session) return null;

  const now = Date.now();

  // 1. Si el token está en memoria y aún es válido (con margen de 10s), usarlo directamente
  if (session.token && now < session.expiresAt - 10000) {
    return session.token;
  }

  // 2. Si no hay token en memoria (por recarga F5) o ya expiró, refrescar usando el refreshToken seguro
  if (session.refreshToken) {
    if (!refreshPromise) {
      refreshPromise = (async () => {
        try {
          const response = await axios.post(API_URL, {
            refreshToken: session.refreshToken,
          });

          const { token, refreshToken, expiresIn } = response.data;
          const refreshedAt = Date.now();

          const newSession = {
            token,
            refreshToken: refreshToken || session.refreshToken,
            expiresAt: refreshedAt + parseInt(expiresIn, 10) * 1000,
          };

          saveAuthSession(newSession);
          return token;
        } catch (error) {
          console.error("Error al refrescar la sesión del administrador:", error);
          return null;
        } finally {
          refreshPromise = null;
        }
      })();
    }

    return refreshPromise;
  }

  return null;
}
