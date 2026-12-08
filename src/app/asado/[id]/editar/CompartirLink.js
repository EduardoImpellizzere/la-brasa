"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { enviarJson } from "@/lib/enviar";
import { Button, FormError, Input, Meta } from "@/components/ui";
import styles from "./form.module.css";

export default function CompartirLink({ id, link }) {
  const [copiado, setCopiado] = useState(false);
  const [generando, setGenerando] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  async function copiar() {
    try {
      await navigator.clipboard.writeText(link);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      setError("No se pudo copiar: seleccioná el link y copialo a mano");
    }
  }

  async function regenerar() {
    const ok = window.confirm(
      "¿Generar un link nuevo? Quien tenga el link actual va a perder el acceso.",
    );
    if (!ok) return;

    setGenerando(true);
    setError("");
    try {
      await enviarJson(`/api/asados/${id}/token`, "POST", {});
      router.refresh();
    } catch (e) {
      setError(e.message);
    } finally {
      setGenerando(false);
    }
  }

  return (
    <div className={styles.compartir}>
      <Meta as="p">
        Con este link tus amigos pueden ver el asado, marcar lo que llevan y
        cargar gastos y transporte, sin crear una cuenta.
      </Meta>
      <div className={styles.inlineRow}>
        <Input readOnly value={link} onFocus={(e) => e.target.select()} />
        <Button variant="secondary" onClick={copiar}>
          {copiado ? "✓ Copiado" : "Copiar"}
        </Button>
      </div>
      <div>
        <Button variant="neutral" onClick={regenerar} disabled={generando}>
          {generando ? "Generando…" : "Generar link nuevo"}
        </Button>
      </div>
      <FormError>{error}</FormError>
    </div>
  );
}
