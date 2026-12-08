"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { enviarJson } from "@/lib/enviar";
import { useEditRow } from "@/components/EditableRow";
import FormActions from "@/components/FormActions";
import styles from "./GastosForm.module.css";

function formInicial(gasto, participantes) {
  return {
    quien: gasto?.quien ?? participantes[0] ?? "",
    descripcion: gasto?.descripcion ?? "",
    monto: gasto ? String(Number(gasto.monto)) : "",
  };
}

export default function GastosForm({ id, participantes = [], gasto }) {
  const [form, setForm] = useState(() => formInicial(gasto, participantes));
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const editRow = useEditRow();

  async function handleSubmit(e) {
    e.preventDefault();
    setGuardando(true);
    setError("");

    try {
      if (gasto) {
        await enviarJson(`/api/asados/${id}/gastos/${gasto.id}`, "PATCH", {
          ...form,
          monto: Number(form.monto),
        });
      } else {
        await enviarJson(`/api/asados/${id}/gastos`, "POST", {
          ...form,
          monto: Number(form.monto),
        });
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

  if (participantes.length === 0) {
    return (
      <p className={styles.aviso}>
        Para cargar gastos primero agregá participantes en{" "}
        <a href={`/asado/${id}/editar`}>Editar asado</a>.
      </p>
    );
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <div className={styles.field}>
        <label className={styles.label}>Quien:</label>
        <select
          className={styles.select}
          value={form.quien}
          onChange={(e) => setForm({ ...form, quien: e.target.value })}
        >
          {participantes.map((nombre) => (
            <option key={nombre} value={nombre}>
              {nombre}
            </option>
          ))}
        </select>
      </div>

      <div className={styles.field}>
        <label className={styles.label}>Cuanto:</label>
        <input
          className={styles.input}
          type="number"
          required
          min="0.01"
          step="0.01"
          placeholder="0.00"
          value={form.monto}
          onChange={(e) => setForm({ ...form, monto: e.target.value })}
        />
      </div>

      <div className={styles.field}>
        <label className={styles.label}>En que?</label>
        <input
          className={styles.input}
          maxLength={120}
          placeholder="Ej: Carne"
          value={form.descripcion}
          onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
        />
      </div>

      <FormActions guardando={guardando} error={error} />
    </form>
  );
}
