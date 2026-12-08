"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { enviarJson } from "@/lib/enviar";
import { useEditRow } from "@/components/EditableRow";
import styles from "./form.module.css";

export default function ParticipanteForm({ id, participante }) {
  const [nombre, setNombre] = useState(participante?.nombre ?? "");
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const editRow = useEditRow();

  async function handleSubmit(e) {
    e.preventDefault();
    setGuardando(true);
    setError("");

    try {
      if (participante) {
        await enviarJson(
          `/api/asados/${id}/participantes/${participante.id}`,
          "PATCH",
          { nombre },
        );
      } else {
        await enviarJson(`/api/asados/${id}/participantes`, "POST", {
          nombre,
        });
        setNombre("");
      }
      router.refresh();
      editRow?.close();
    } catch (e) {
      setError(e.message);
    } finally {
      setGuardando(false);
    }
  }

  return (
    <form className={styles.inline} onSubmit={handleSubmit}>
      <div className={styles.inlineRow}>
        <input
          className={styles.input}
          required
          maxLength={120}
          value={nombre}
          placeholder={participante ? "" : "Nombre de quien se suma"}
          onChange={(e) => setNombre(e.target.value)}
          autoFocus={!!participante}
        />
        {editRow && (
          <button
            type="button"
            className={styles.btnSecondary}
            onClick={editRow.close}
            disabled={guardando}
          >
            Cancelar
          </button>
        )}
        <button
          type="submit"
          className={styles.btnSecondary}
          disabled={guardando}
        >
          {participante ? "Guardar" : "+ Agregar"}
        </button>
      </div>
      {error && <p className={styles.error}>{error}</p>}
    </form>
  );
}
