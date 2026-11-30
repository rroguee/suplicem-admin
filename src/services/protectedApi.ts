import { getValidToken } from "@/utils/refreshToken";
import { clearAuthSession } from "@/utils/authStorage";
import axios from "axios";

const protectedApi = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000/api",
  timeout: 10000,
});

// Interceptor de Petición
protectedApi.interceptors.request.use(async (config) => {
  const token = await getValidToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
    return config;
  }

  // Si no hay token disponible, limpiar y redirigir limpiamente
  clearAuthSession();
  if (typeof window !== "undefined") {
    localStorage.removeItem("auth-web-key");
    if (!window.location.pathname.includes("/signin")) {
      window.location.href = "/signin";
    }
  }
  return Promise.reject(new Error("Sesión no iniciada"));
});

// Interceptor de Respuesta: capturar 401 y limpiar sesión sin errores no controlados
protectedApi.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      clearAuthSession();
      if (typeof window !== "undefined") {
        localStorage.removeItem("auth-web-key");
        if (!window.location.pathname.includes("/signin")) {
          window.location.href = "/signin";
        }
      }
    }
    return Promise.reject(error);
  }
);

export default protectedApi;
