"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { ESTADOS_ASADO } from "@/lib/opciones";
import { enviarJson } from "@/lib/enviar";
import FormActions from "@/components/FormActions";
import styles from "./page.module.css";

export default function NuevoAsadoForm() {
  const [form, setForm] = useState({
    nombre: "",
    fecha: "",
    hora: "",
    lugar: "",
    estado: "planeado",
    participantes: [],
  });
  const [newParticipant, setNewParticipant] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  function handleAddParticipant() {
    const nombre = newParticipant.trim();
    if (!nombre) return;

    const repetido = form.participantes.some(
      (p) => p.toLowerCase() === nombre.toLowerCase(),
    );
    if (!repetido) {
      setForm({ ...form, participantes: [...form.participantes, nombre] });
    }
    setNewParticipant("");
  }

  function handleRemoveParticipant(nombre) {
    setForm({
      ...form,
      participantes: form.participantes.filter((p) => p !== nombre),
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setGuardando(true);
    setError("");

    try {
      const data = await enviarJson("/api/asados", "POST", form);
      router.push(`/asado/${data.id}`);
    } catch (e) {
      setError(e.message);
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
          onChange={(e) => setForm({ ...form, nombre: e.target.value })}
        />
      </div>

      <div className={styles.fieldRow}>
        <div className={styles.field}>
          <label className={styles.label}>Fecha:</label>
          <input
            className={styles.input}
            type="date"
            value={form.fecha}
            onChange={(e) => setForm({ ...form, fecha: e.target.value })}
          />
        </div>

        <div className={styles.field}>
          <label className={styles.label}>Hora:</label>
          <input
            className={styles.input}
            type="time"
            value={form.hora}
            onChange={(e) => setForm({ ...form, hora: e.target.value })}
          />
        </div>
      </div>

      <div className={styles.field}>
        <label className={styles.label}>Lugar:</label>
        <input
          className={styles.input}
          value={form.lugar}
          onChange={(e) => setForm({ ...form, lugar: e.target.value })}
        />
      </div>

      <div className={styles.field}>
        <label className={styles.label}>Estado:</label>
        <select
          className={styles.select}
          value={form.estado}
          onChange={(e) => setForm({ ...form, estado: e.target.value })}
        >
          {ESTADOS_ASADO.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>
      </div>

      <div className={styles.field}>
        <label className={styles.label}>¿Quienes van?</label>
        <div className={styles.participantRow}>
          <input
            className={styles.input}
            maxLength={120}
            placeholder="Nombre y Enter"
            value={newParticipant}
            onChange={(e) => setNewParticipant(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleAddParticipant();
              }
            }}
          />
          <button
            className={styles.btnSecondary}
            type="button"
            onClick={handleAddParticipant}
          >
            + Agregar
          </button>
        </div>
        <ul className={styles.participantList}>
          {form.participantes.map((person) => (
            <li className={styles.participantTag} key={person}>
              {person}
              <button
                type="button"
                className={styles.tagRemove}
                onClick={() => handleRemoveParticipant(person)}
                aria-label={`Sacar a ${person}`}
              >
                <X size={12} />
              </button>
            </li>
          ))}
        </ul>
      </div>

      <FormActions
        guardando={guardando}
        error={error}
        submitLabel="Crear asado"
      />
    </form>
  );
}
