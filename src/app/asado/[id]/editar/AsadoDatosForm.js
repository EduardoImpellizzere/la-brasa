"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ESTADOS_ASADO } from "@/lib/opciones";
import { enviarJson } from "@/lib/enviar";
import FormActions from "@/components/FormActions";
import styles from "./form.module.css";

export default function AsadoDatosForm({ asado }) {
  const [form, setForm] = useState({
    nombre: asado.nombre ?? "",
    fecha: asado.fecha ?? "",
    hora: asado.hora ?? "",
    lugar: asado.lugar ?? "",
    estado: asado.estado ?? ESTADOS_ASADO[0].value,
  });
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const [guardado, setGuardado] = useState(false);
  const router = useRouter();

  function cambiar(campo, valor) {
    setForm({ ...form, [campo]: valor });
    setGuardado(false);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setGuardando(true);
    setError("");

    try {
      await enviarJson(`/api/asados/${asado.id}`, "PATCH", form);
      setGuardado(true);
      router.refresh();
    } catch (e) {
      setError(e.message);
    } finally {
      setGuardando(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <div className={styles.field}>
        <label className={styles.label}>¿Cual es la ocasión?</label>
        <input
          className={styles.input}
          required
          maxLength={120}
          placeholder="Ej: Cumple de Juan"
          value={form.nombre}
          onChange={(e) => cambiar("nombre", e.target.value)}
        />
      </div>

      <div className={styles.row}>
        <div className={styles.field}>
          <label className={styles.label}>Fecha:</label>
          <input
            className={styles.input}
            type="date"
            value={form.fecha}
            onChange={(e) => cambiar("fecha", e.target.value)}
          />
        </div>
        <div className={styles.field}>
          <label className={styles.label}>Hora:</label>
          <input
            className={styles.input}
            type="time"
            value={form.hora}
            onChange={(e) => cambiar("hora", e.target.value)}
          />
        </div>
      </div>

      <div className={styles.field}>
        <label className={styles.label}>Lugar:</label>
        <input
          className={styles.input}
          value={form.lugar}
          onChange={(e) => cambiar("lugar", e.target.value)}
        />
      </div>

      <div className={styles.field}>
        <label className={styles.label}>Estado:</label>
        <select
          className={styles.input}
          value={form.estado}
          onChange={(e) => cambiar("estado", e.target.value)}
        >
          {ESTADOS_ASADO.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      </div>

      {guardado && <p className={styles.ok}>✓ Cambios guardados</p>}
      <FormActions guardando={guardando} error={error} submitLabel="Guardar" />
    </form>
  );
}
