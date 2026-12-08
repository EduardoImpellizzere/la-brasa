"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ESTADOS_ASADO } from "@/lib/opciones";
import { enviarJson } from "@/lib/enviar";
import FormActions from "@/components/FormActions";
import TipoJuntadaPicker from "@/components/TipoJuntadaPicker";
import LugarCampos from "@/components/LugarCampos";
import { Field, FieldRow, Form, Input, Select } from "@/components/ui";
import styles from "./form.module.css";

export default function AsadoDatosForm({ asado }) {
  const [form, setForm] = useState({
    nombre: asado.nombre ?? "",
    tipo: asado.tipo ?? "asado",
    fecha: asado.fecha ?? "",
    hora: asado.hora ?? "",
    lugar: asado.lugar ?? "",
    lugarDetalle: asado.lugar_detalle ?? "",
    direccion: asado.direccion ?? "",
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
    <Form onSubmit={handleSubmit}>
      <Field label="¿Cual es la ocasión?">
        <Input
          required
          maxLength={120}
          placeholder="Ej: Cumple de Juan"
          value={form.nombre}
          onChange={(e) => cambiar("nombre", e.target.value)}
        />
      </Field>

      <Field label="¿Qué tipo de juntada?">
        <TipoJuntadaPicker
          value={form.tipo}
          onChange={(tipo) => cambiar("tipo", tipo)}
        />
      </Field>

      <FieldRow>
        <Field label="Fecha:">
          <Input
            type="date"
            value={form.fecha}
            onChange={(e) => cambiar("fecha", e.target.value)}
          />
        </Field>
        <Field label="Hora:">
          <Input
            type="time"
            value={form.hora}
            onChange={(e) => cambiar("hora", e.target.value)}
          />
        </Field>
      </FieldRow>

      <LugarCampos valores={form} onChange={cambiar} />

      <Field label="Estado:">
        <Select
          value={form.estado}
          onChange={(e) => cambiar("estado", e.target.value)}
          options={ESTADOS_ASADO}
        />
      </Field>

      {guardado && <p className={styles.ok}>✓ Cambios guardados</p>}
      <FormActions guardando={guardando} error={error} submitLabel="Guardar" />
    </Form>
  );
}
