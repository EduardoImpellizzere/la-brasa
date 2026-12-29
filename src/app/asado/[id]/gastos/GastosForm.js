"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { enviarJson } from "@/lib/enviar";
import { useEditRow } from "@/components/EditableRow";
import FormActions from "@/components/FormActions";
import { Field, Form, Input, Notice, Select } from "@/components/ui";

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
      <Notice>
        Para cargar gastos primero agregá participantes en{" "}
        <a href={`/asado/${id}/editar#participantes`}>Editar asado</a>.
      </Notice>
    );
  }

  // Un gasto viejo puede estar a nombre de alguien que ya no participa: se
  // muestra para que se note y se pueda pasar a otra persona
  const personas =
    gasto && !participantes.includes(gasto.quien)
      ? [gasto.quien, ...participantes]
      : participantes;

  return (
    <Form onSubmit={handleSubmit}>
      <Field label="Quien:">
        <Select
          value={form.quien}
          onChange={(e) => setForm({ ...form, quien: e.target.value })}
          options={personas}
        />
      </Field>

      <Field label="Cuanto:">
        <Input
          type="number"
          required
          min="0.01"
          step="0.01"
          placeholder="0.00"
          value={form.monto}
          onChange={(e) => setForm({ ...form, monto: e.target.value })}
        />
      </Field>

      <Field label="En que?">
        <Input
          maxLength={120}
          placeholder="Ej: Carne"
          value={form.descripcion}
          onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
        />
      </Field>

      <FormActions guardando={guardando} error={error} />
    </Form>
  );
}
