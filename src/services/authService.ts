import api from "./api";
import { safeRequest } from "./apiSafe";
import type { AuthUser } from "@/context/authContext";

export interface AuthLoginData {
  success: boolean;
  emailVerified?: boolean;
  idToken?: string;
  refreshToken?: string;
  expiresIn?: string;
}

export interface CurrentUserData {
  success: boolean;
  user?: AuthUser;
}

export const login = async (email: string, password: string) => {
  return await safeRequest<AuthLoginData>(() => api.post("/auth/login", { email, password }));
};


export const getCurrentUser = async (token: string) => {
  return await safeRequest<CurrentUserData>(() =>
    api.get("/auth/me", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
  );
};
