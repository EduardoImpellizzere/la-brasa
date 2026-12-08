"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ExternalLink, House, MapPin } from "lucide-react";
import { enviarJson } from "@/lib/enviar";
import { esLink, linkMaps } from "@/lib/lugar";
import { EditRowContext } from "@/components/EditableRow";
import FormActions from "@/components/FormActions";
import LugarCampos from "@/components/LugarCampos";
import { Button, Form, Meta, Section, TextButton } from "@/components/ui";
import styles from "./UbicacionCard.module.css";

// Tarjeta "Ubicación" del resumen. Quien organiza la edita acá mismo, sin ir
// a Editar y compartir.
export default function UbicacionCard({ asado, puedeEditar }) {
  const [editando, setEditando] = useState(false);

  const nombre = asado.lugar?.trim();
  const detalle = asado.lugar_detalle?.trim();
  const direccion = asado.direccion?.trim();
  const mapsUrl = linkMaps(direccion);
  const vacio = !nombre && !detalle && !direccion;

  const accion =
    puedeEditar && !editando ? (
      <TextButton onClick={() => setEditando(true)}>
        {vacio ? "+ Agregar" : "Editar"}
      </TextButton>
    ) : null;

  return (
    <Section title="Ubicación" aside={accion}>
      {editando ? (
        <EditRowContext.Provider value={{ close: () => setEditando(false) }}>
          <UbicacionForm asado={asado} onGuardado={() => setEditando(false)} />
        </EditRowContext.Provider>
      ) : vacio ? (
        <Meta as="p">Sin lugar definido</Meta>
      ) : (
        <div className={styles.datos}>
          {nombre && (
            <p className={styles.nombre}>
              <House size={14} aria-hidden="true" /> {nombre}
            </p>
          )}
          {detalle && <Meta as="p">{detalle}</Meta>}
          {direccion && !esLink(direccion) && (
            <Meta as="p" className={styles.direccion}>
              <MapPin size={12} aria-hidden="true" /> {direccion}
            </Meta>
          )}
          {mapsUrl && (
            <Button
              variant="secondary"
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.maps}
            >
              <ExternalLink size={14} aria-hidden="true" /> Abrir en Maps
            </Button>
          )}
        </div>
      )}
    </Section>
  );
}

function UbicacionForm({ asado, onGuardado }) {
  const [form, setForm] = useState({
    lugar: asado.lugar ?? "",
    lugarDetalle: asado.lugar_detalle ?? "",
    direccion: asado.direccion ?? "",
  });
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  async function handleSubmit(e) {
    e.preventDefault();
    setGuardando(true);
    setError("");
    try {
      // Solo los campos del lugar: el PATCH acepta cambios parciales
      await enviarJson(`/api/asados/${asado.id}`, "PATCH", form);
      onGuardado();
      router.refresh();
    } catch (e) {
      setError(e.message);
      setGuardando(false);
    }
  }

  return (
    <Form onSubmit={handleSubmit}>
      <LugarCampos
        valores={form}
        onChange={(campo, valor) => setForm({ ...form, [campo]: valor })}
      />
      <FormActions guardando={guardando} error={error} />
    </Form>
  );
}
