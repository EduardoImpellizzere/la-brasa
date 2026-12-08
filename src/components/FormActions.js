"use client";

import { useEditRow } from "./EditableRow";
import { Button, FormError } from "./ui";
import styles from "./FormActions.module.css";

export default function FormActions({ guardando, error, submitLabel }) {
  const editRow = useEditRow();
  const label = submitLabel ?? (editRow ? "Guardar" : "Enviar");

  return (
    <div className={styles.wrapper}>
      <FormError>{error}</FormError>
      <div className={styles.actions}>
        {editRow && (
          <Button
            variant="neutral"
            onClick={editRow.close}
            disabled={guardando}
          >
            Cancelar
          </Button>
        )}
        <Button type="submit" className={styles.submit} disabled={guardando}>
          {guardando ? "Guardando…" : label}
        </Button>
      </div>
    </div>
  );
}
