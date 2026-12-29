"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ROLES_TRANSPORTE, TIPOS_TRANSPORTE } from "@/lib/opciones";
import { enviarJson } from "@/lib/enviar";
import { useEditRow } from "@/components/EditableRow";
import FormActions from "@/components/FormActions";
import { Field, Form, Input, Notice, Select } from "@/components/ui";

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
      <Notice>
        Para organizar el transporte primero agregá participantes en{" "}
        <a href={`/asado/${id}/editar#participantes`}>Editar asado</a>.
      </Notice>
    );
  }

  return (
    <Form onSubmit={handleSubmit}>
      <Field label="Quien:">
        <Select
          value={form.nombre}
          onChange={(e) => setForm({ ...form, nombre: e.target.value })}
          options={participantes}
        />
      </Field>

      <Field label="Rol:">
        <Select
          value={form.rol}
          onChange={(e) =>
            setForm({
              ...form,
              rol: e.target.value,
              tipoTransporte: TIPOS_TRANSPORTE[0].value,
              lugaresDisponibles: 0,
            })
          }
          options={ROLES_TRANSPORTE}
        />
      </Field>

      {form.rol === "conductor" && (
        <>
          <Field label="Tipo de transporte:">
            <Select
              value={form.tipoTransporte}
              onChange={(e) =>
                setForm({ ...form, tipoTransporte: e.target.value })
              }
              options={TIPOS_TRANSPORTE}
            />
          </Field>

          <Field label="Lugares disponibles:">
            <Input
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
          </Field>
        </>
      )}

      <FormActions guardando={guardando} error={error} />
    </Form>
  );
}
