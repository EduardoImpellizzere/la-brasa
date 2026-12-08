"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ESTADOS_ITEM } from "@/lib/opciones";
import styles from "./ItemEstadoSelect.module.css";

export default function ItemEstadoSelect({ asadoId, itemId, estado }) {
  const [valor, setValor] = useState(estado);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState(false);
  const router = useRouter();

  async function handleChange(e) {
    const nuevoEstado = e.target.value;
    const anterior = valor;

    setValor(nuevoEstado);
    setGuardando(true);
    setError(false);

    try {
      const response = await fetch(
        `/api/asados/${asadoId}/items/${itemId}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ estado: nuevoEstado }),
        },
      );
      if (!response.ok) throw new Error();
      router.refresh();
    } catch {
      setValor(anterior);
      setError(true);
    } finally {
      setGuardando(false);
    }
  }

  const isOk = valor === "confirmado" || valor === "comprado";

  return (
    <select
      className={`${styles.select} ${isOk ? styles.ok : styles.pending} ${error ? styles.error : ""}`}
      value={valor}
      onChange={handleChange}
      disabled={guardando}
      aria-label="Estado del item"
      title={error ? "No se pudo guardar, probá de nuevo" : undefined}
    >
      {ESTADOS_ITEM.map((e) => (
        <option key={e.value} value={e.value}>
          {e.label}
        </option>
      ))}
    </select>
  );
}
