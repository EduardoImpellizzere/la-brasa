"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ROLES_TRANSPORTE, TIPOS_TRANSPORTE } from "@/lib/opciones";
import { enviarJson } from "@/lib/enviar";
import { useEditRow } from "@/components/EditableRow";
import FormActions from "@/components/FormActions";
import styles from "./TransporteForm.module.css";

function formInicial(registro, participantes) {
  return {
    nombre: registro?.nombre ?? participantes[0] ?? "",
    rol: registro?.rol ?? ROLES_TRANSPORTE[0].value,
    tipoTransporte: registro?.tipo_transporte ?? TIPOS_TRANSPORTE[0].value,
    lugaresDisponibles: registro?.lugares_disponibles ?? 0,
  };
}

export default function TransporteForm({ id, participantes = [], registro }) {
  const [form, setForm] = useState(() => formInicial(registro, participantes));
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const editRow = useEditRow();

  async function handleSubmit(e) {
    e.preventDefault();
    setGuardando(true);
    setError("");

    try {
      if (registro) {
        await enviarJson(
          `/api/asados/${id}/transporte/${registro.id}`,
          "PATCH",
          form,
        );
      } else {
        await enviarJson(`/api/asados/${id}/transporte`, "POST", form);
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
        Para organizar el transporte primero agregá participantes en{" "}
        <a href={`/asado/${id}/editar`}>Editar asado</a>.
      </p>
    );
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <div className={styles.field}>
        <div className={styles.label}>Quien:</div>
        <select
          className={styles.select}
          value={form.nombre}
          onChange={(e) => setForm({ ...form, nombre: e.target.value })}
        >
          {participantes.map((nombre) => (
            <option key={nombre} value={nombre}>
              {nombre}
            </option>
          ))}
        </select>
      </div>

      <div className={styles.field}>
        <div className={styles.label}>Rol:</div>
        <select
          className={styles.select}
          value={form.rol}
          onChange={(e) =>
            setForm({
              ...form,
              rol: e.target.value,
              tipoTransporte: TIPOS_TRANSPORTE[0].value,
              lugaresDisponibles: 0,
            })
          }
        >
          {ROLES_TRANSPORTE.map((rol) => (
            <option key={rol.value} value={rol.value}>
              {rol.label}
            </option>
          ))}
        </select>
      </div>

      {form.rol === "conductor" && (
        <>
          <div className={styles.field}>
            <div className={styles.label}>Tipo de transporte:</div>
            <select
              className={styles.select}
              value={form.tipoTransporte}
              onChange={(e) =>
                setForm({ ...form, tipoTransporte: e.target.value })
              }
            >
              {TIPOS_TRANSPORTE.map((tipoTransporte) => (
                <option key={tipoTransporte.value} value={tipoTransporte.value}>
                  {tipoTransporte.label}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.field}>
            <div className={styles.label}>Lugares disponibles:</div>
            <input
              className={styles.input}
              type="number"
              required
              min="0"
              max="50"
              step="1"
              value={form.lugaresDisponibles}
              onChange={(e) =>
                setForm({ ...form, lugaresDisponibles: Number(e.target.value) })
              }
            />
          </div>
        </>
      )}

      <FormActions guardando={guardando} error={error} />
    </form>
  );
}
