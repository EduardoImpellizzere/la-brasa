"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ESTADOS_ITEM } from "@/lib/opciones";
import { enviarJson } from "@/lib/enviar";
import { useEditRow } from "@/components/EditableRow";
import FormActions from "@/components/FormActions";
import { Field, Form, Input, Select } from "@/components/ui";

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
    <Form onSubmit={handleSubmit}>
      <Field label="Cosa:">
        <Input
          required
          maxLength={120}
          placeholder="Ej: Carbón"
          value={form.nombre}
          onChange={(e) => setForm({ ...form, nombre: e.target.value })}
        />
      </Field>

      <Field label="Quien:">
        <Select
          value={form.quien}
          onChange={(e) => setForm({ ...form, quien: e.target.value })}
          options={[{ value: "", label: "Sin asignar" }, ...participantes]}
        />
      </Field>

      <Field label="Estado:">
        <Select
          value={form.estado}
          onChange={(e) => setForm({ ...form, estado: e.target.value })}
          options={ESTADOS_ITEM}
        />
      </Field>

      <FormActions guardando={guardando} error={error} />
    </Form>
  );
}
