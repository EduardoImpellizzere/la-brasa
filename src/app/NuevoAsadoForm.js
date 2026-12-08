"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { ESTADOS_ASADO } from "@/lib/opciones";
import { enviarJson } from "@/lib/enviar";
import FormActions from "@/components/FormActions";
import TipoJuntadaPicker from "@/components/TipoJuntadaPicker";
import LugarCampos from "@/components/LugarCampos";
import { Button, Field, FieldRow, Form, Input, Select } from "@/components/ui";
import styles from "./NuevoAsadoForm.module.css";

export default function NuevoAsadoForm() {
  const [form, setForm] = useState({
    nombre: "",
    tipo: "asado",
    fecha: "",
    hora: "",
    lugar: "",
    lugarDetalle: "",
    direccion: "",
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
    <Form onSubmit={handleSubmit}>
      <Field label="¿Cual es la ocasión?">
        <Input
          required
          maxLength={120}
          placeholder="Ej: Cumple de Juan"
          value={form.nombre}
          onChange={(e) => setForm({ ...form, nombre: e.target.value })}
        />
      </Field>

      <Field label="¿Qué tipo de juntada?">
        <TipoJuntadaPicker
          value={form.tipo}
          onChange={(tipo) => setForm({ ...form, tipo })}
        />
      </Field>

      <FieldRow>
        <Field label="Fecha:">
          <Input
            type="date"
            value={form.fecha}
            onChange={(e) => setForm({ ...form, fecha: e.target.value })}
          />
        </Field>
        <Field label="Hora:">
          <Input
            type="time"
            value={form.hora}
            onChange={(e) => setForm({ ...form, hora: e.target.value })}
          />
        </Field>
      </FieldRow>

      <LugarCampos
        valores={form}
        onChange={(campo, valor) => setForm({ ...form, [campo]: valor })}
      />

      <Field label="Estado:">
        <Select
          value={form.estado}
          onChange={(e) => setForm({ ...form, estado: e.target.value })}
          options={ESTADOS_ASADO}
        />
      </Field>

      <Field label="¿Quienes van?">
        <div className={styles.participantRow}>
          <Input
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
          <Button variant="secondary" onClick={handleAddParticipant}>
            + Agregar
          </Button>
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
      </Field>

      <FormActions
        guardando={guardando}
        error={error}
        submitLabel="Crear juntada"
      />
    </Form>
  );
}
