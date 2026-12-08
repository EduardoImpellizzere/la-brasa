"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ESTADOS_ITEM } from "@/lib/opciones";
import { enviarJson } from "@/lib/enviar";
import { useEditRow } from "@/components/EditableRow";
import FormActions from "@/components/FormActions";
import styles from "./itemForm.module.css";

function formInicial(item, participantes) {
  return {
    nombre: item?.nombre ?? "",
    quien: item ? (item.quien ?? "") : (participantes[0] ?? ""),
    estado: item?.estado ?? ESTADOS_ITEM[0].value,
  };
}

export default function ItemForm({ id, participantes = [], item }) {
  const [form, setForm] = useState(() => formInicial(item, participantes));
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const editRow = useEditRow();

  async function handleSubmit(e) {
    e.preventDefault();
    setGuardando(true);
    setError("");

    try {
      if (item) {
        await enviarJson(`/api/asados/${id}/items/${item.id}`, "PATCH", form);
      } else {
        await enviarJson(`/api/asados/${id}/items`, "POST", form);
        setForm(formInicial(null, participantes));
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
    <form className={styles.form} onSubmit={handleSubmit}>
      <div className={styles.field}>
        <label className={styles.label}>Cosa:</label>
        <input
          className={styles.input}
          required
          maxLength={120}
          placeholder="Ej: Carbón"
          value={form.nombre}
          onChange={(e) => setForm({ ...form, nombre: e.target.value })}
        />
      </div>

      <div className={styles.field}>
        <label className={styles.label}>Quien:</label>
        <select
          className={styles.select}
          value={form.quien}
          onChange={(e) => setForm({ ...form, quien: e.target.value })}
        >
          <option value="">Sin asignar</option>
          {participantes.map((nombre) => (
            <option key={nombre} value={nombre}>
              {nombre}
            </option>
          ))}
        </select>
      </div>

      <div className={styles.field}>
        <label className={styles.label}>Estado:</label>
        <select
          className={styles.select}
          value={form.estado}
          onChange={(e) => setForm({ ...form, estado: e.target.value })}
        >
          {ESTADOS_ITEM.map((estadoItem) => (
            <option key={estadoItem.value} value={estadoItem.value}>
              {estadoItem.label}
            </option>
          ))}
        </select>
      </div>

      <FormActions guardando={guardando} error={error} />
    </form>
  );
}
