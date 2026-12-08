"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { Button, FormError } from "./ui";
import styles from "./LoginButton.module.css";

// Lleva al login de Google y vuelve a la página indicada
export default function LoginButton({ habilitado = true, volverA = "/" }) {
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");

  async function entrar() {
    setCargando(true);
    setError("");
    const { error } = await authClient.signIn.social({
      provider: "google",
      callbackURL: volverA,
    });
    if (error) {
      setError(error.message || "No se pudo iniciar sesión");
      setCargando(false);
    }
  }

  return (
    <div className={styles.wrapper}>
      <Button onClick={entrar} disabled={!habilitado || cargando}>
        <GoogleIcon />
        {cargando ? "Redirigiendo…" : "Entrar con Google"}
      </Button>
      {!habilitado && (
        <FormError>
          Falta configurar GOOGLE_CLIENT_ID y GOOGLE_CLIENT_SECRET.
        </FormError>
      )}
      <FormError>{error}</FormError>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg className={styles.icon} viewBox="0 0 48 48" aria-hidden="true">
      <path
        fill="#fff"
        d="M44.5 20H24v8.5h11.8C34.7 33.9 30.1 37 24 37c-7.2 0-13-5.8-13-13s5.8-13 13-13c3.1 0 5.9 1.1 8.1 2.9l6.4-6.4C34.6 4.1 29.6 2 24 2 11.8 2 2 11.8 2 24s9.8 22 22 22c11 0 21-8 21-22 0-1.3-.2-2.7-.5-4z"
      />
    </svg>
  );
}
