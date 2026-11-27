"use client";
import Checkbox from "@/components/form/input/Checkbox";
import Input from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
import Button from "@/components/ui/button/Button";
import { ChevronLeftIcon, EyeCloseIcon, EyeIcon } from "@/icons";
import Link from "next/link";
import Image from "next/image";
import React, { useState, useContext } from "react"; // Añadido useContext
import { useRouter } from "next/navigation";
import { login, getCurrentUser } from "@/services/authService";
import { AuthContext } from "@/context/authContext"; // Importado AuthContext
import CustomAlert from "@/components/CustomAlert"; // Importado CustomAlert
import { useCustomAlert } from "@/hooks/useCustomAlert";
import { saveAuthSession } from "@/utils/authStorage";

export default function SignInForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [isChecked, setIsChecked] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const router = useRouter();

  // Obtener la función logIn del AuthContext
  const { logIn } = useContext(AuthContext);

  // Hook centralizado para alertas
  const { alertConfig, showAlert, closeAlert } = useCustomAlert();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    console.log("Intentando iniciar sesión con email:", email);

    if (!email || !password) {
      showAlert({
        type: 'error',
        title: 'Campos Incompletos',
        message: 'Por favor, complete todos los campos.',
      });
      console.log("Campos incompletos");
      return;
    }

    try {
      console.log("Llamando a login service...");
      const responseLogin = await login(email, password);
      console.log("Respuesta login:", responseLogin);

      if (responseLogin?.data?.success) {
        if (!responseLogin?.data?.emailVerified) {
          showAlert({
            type: 'error',
            title: 'Correo no verificado',
            message: 'El correo no está verificado. Por favor, revisa el enlace de verificación enviado a tu correo.',
          });
          console.log("Correo no verificado");
          return;
        }

        console.log("Obteniendo datos del usuario con token...");
        const responseUser = await getCurrentUser(responseLogin?.data?.idToken);
        console.log("Respuesta usuario:", responseUser);

        if (responseUser?.data?.success) {
          const authenticatedUser = responseUser.data.user;

          // 🛡️ Regla de Control de Acceso:
          // El panel web es de uso exclusivo para Administradores y Vendedores
          if (authenticatedUser?.userType !== "admin" && authenticatedUser?.userType !== "seller") {
            showAlert({
              type: 'error',
              title: 'Acceso Restringido',
              message: 'Este panel administrativo es exclusivo para Administradores y Vendedores de Suplicem. Si eres cliente o transportista, por favor utiliza la app móvil.',
            });
            return;
          }

          const now = Date.now();
          const newSession = {
            token: responseLogin?.data?.idToken,
            refreshToken: responseLogin?.data?.refreshToken,
            expiresAt: now + parseInt(responseLogin?.data?.expiresIn) * 1000,
          };

          saveAuthSession(newSession);
        
          logIn(authenticatedUser);
        } else {
          showAlert({
            type: 'error',
            title: 'Error de Usuario',
            message: 'Usuario no encontrado o datos incompletos.',
          });
          console.log("Error: Usuario no encontrado");
        }
      } else {
        showAlert({
          type: 'error',
          title: 'Credenciales Inválidas',
          message: 'Las credenciales proporcionadas no son válidas.',
        });
        console.log("Credenciales inválidas");
      }
    } catch (error) {
      console.error("Error al iniciar sesión:", error);
      showAlert({
        type: 'error',
        title: 'Error del Servidor',
        message: 'Ocurrió un error inesperado al intentar iniciar sesión. Inténtalo de nuevo más tarde.',
      });
    }
  };

  return (
    <div className="flex flex-col flex-1 lg:w-1/2 w-full justify-center min-h-screen">
      <div className="w-full max-w-md mx-auto mb-5">
        <Link
          href="/admin/basic-tables"
          className="inline-flex items-center text-sm text-gray-500 transition-colors hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
        >
          <ChevronLeftIcon />
          Volver al panel
        </Link>
      </div>
      <div className="flex flex-col justify-start w-full max-w-md mx-auto mt-2">
        <div>
          <div className="mb-6 flex justify-center">
            <Image
              width={260}
              height={120}
              src="/images/logo/logo-suplicem.png"
              alt="Suplicem Logo"
              className="dark:hidden h-auto w-auto max-h-24"
              priority
            />
            <Image
              width={260}
              height={120}
              src="/images/logo/logo-suplicem-dark.png"
              alt="Suplicem Logo"
              className="hidden dark:block h-auto w-auto max-h-24"
              priority
            />
          </div>

          <form onSubmit={handleSubmit}>
            <div className="space-y-6">
              <div>
                <Label>
                  Correo electrónico <span className="text-error-500">*</span>
                </Label>
                <Input
                  placeholder="info@gmail.com"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div>
                <Label>
                  Contraseña <span className="text-error-500">*</span>
                </Label>
                <div className="relative">
                  <Input
                    type={showPassword ? "text" : "password"}
                    placeholder="Ingresa tu contraseña"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <span
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute z-30 -translate-y-1/2 cursor-pointer right-4 top-1/2"
                  >
                    {showPassword ? (
                      <EyeIcon className="fill-gray-500 dark:fill-gray-400" />
                    ) : (
                      <EyeCloseIcon className="fill-gray-500 dark:fill-gray-400" />
                    )}
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Checkbox checked={isChecked} onChange={setIsChecked} />
                  <span className="block font-normal text-gray-600 text-theme-sm dark:text-gray-300">
                    Mantener sesión iniciada
                  </span>
                </div>
                <Link
                  href="/reset-password"
                  className="text-sm font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400"
                >
                  ¿Olvidaste tu contraseña?
                </Link>
              </div>
              <div>
                <Button
                  className="w-full bg-brand-500 hover:bg-brand-600 active:bg-brand-700 text-white font-semibold py-3 rounded-xl shadow-sm transition"
                  size="sm"
                  type="submit"
                >
                  Iniciar sesión
                </Button>
              </div>
            </div>
          </form>
        </div>
      </div>
      {/* CustomAlert para mostrar mensajes */}
      <CustomAlert
        isOpen={alertConfig.isOpen}
        type={alertConfig.type}
        title={alertConfig.title}
        message={alertConfig.message}
        onConfirm={alertConfig.onConfirm}
        onCancel={alertConfig.onCancel}
        onClose={closeAlert}
      />
    </div>
  );
}
