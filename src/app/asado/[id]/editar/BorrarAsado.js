"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { enviarJson } from "@/lib/enviar";
import styles from "./form.module.css";

export default function BorrarAsado({ id, nombre }) {
  const [borrando, setBorrando] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  async function handleClick() {
    const ok = window.confirm(
      `¿Borrar "${nombre}" con todo lo que tiene cargado? No se puede deshacer.`,
    );
    if (!ok) return;

    setBorrando(true);
    setError("");
    try {
      await enviarJson(`/api/asados/${id}`, "DELETE");
      router.push("/");
    } catch (e) {
      setError(e.message);
      setBorrando(false);
    }
  }

  return (
    <div className={styles.dangerActions}>
      <button
        type="button"
        className={styles.btnDanger}
        onClick={handleClick}
        disabled={borrando}
      >
        {borrando ? "Borrando…" : "Borrar asado"}
      </button>
      {error && <p className={styles.error}>{error}</p>}
    </div>
  );
}
