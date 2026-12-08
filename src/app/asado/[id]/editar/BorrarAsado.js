"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { enviarJson } from "@/lib/enviar";
import { Button, FormError } from "@/components/ui";
import styles from "./form.module.css";

export default function BorrarAsado({ id, nombre, etiqueta }) {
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
      <Button variant="danger" onClick={handleClick} disabled={borrando}>
        {borrando ? "Borrando…" : etiqueta}
      </Button>
      <FormError>{error}</FormError>
    </div>
  );
}
