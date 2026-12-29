"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { enviarJson } from "@/lib/enviar";
import { Button, FormError } from "@/components/ui";
import styles from "./form.module.css";

// personas: los participantes que todavía no están en ningún grupo
export default function GrupoForm({ id, personas }) {
  const [elegidos, setElegidos] = useState([]);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  function alternar(personaId) {
    setElegidos((actuales) =>
      actuales.includes(personaId)
        ? actuales.filter((e) => e !== personaId)
        : [...actuales, personaId],
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setGuardando(true);
    setError("");

    try {
      await enviarJson(`/api/asados/${id}/grupos`, "POST", {
        // Sin quienes se sacaron de la lista después de marcarlos
        participantes: personas
          .map((p) => p.id)
          .filter((p) => elegidos.includes(p)),
      });
      setElegidos([]);
      router.refresh();
    } catch (e) {
      setError(e.message);
    } finally {
      setGuardando(false);
    }
  }

  return (
    <form className={styles.grupo} onSubmit={handleSubmit}>
      <div className={styles.personas}>
        {personas.map((persona) => (
          <label key={persona.id} className={styles.persona}>
            <input
              type="checkbox"
              checked={elegidos.includes(persona.id)}
              onChange={() => alternar(persona.id)}
            />
            <span>{persona.nombre}</span>
          </label>
        ))}
      </div>
      <Button variant="secondary" type="submit" disabled={guardando}>
        {guardando ? "Guardando…" : "Guardar grupo"}
      </Button>
      <FormError>{error}</FormError>
    </form>
  );
}
