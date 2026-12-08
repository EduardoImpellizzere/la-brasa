"use client";

import { useEditRow } from "./EditableRow";
import styles from "./FormActions.module.css";

export default function FormActions({ guardando, error, submitLabel }) {
  const editRow = useEditRow();
  const label = submitLabel ?? (editRow ? "Guardar" : "Enviar");

  return (
    <div className={styles.wrapper}>
      {error && <p className={styles.error}>{error}</p>}
      <div className={styles.actions}>
        {editRow && (
          <button
            type="button"
            className={styles.btnSecondary}
            onClick={editRow.close}
            disabled={guardando}
          >
            Cancelar
          </button>
        )}
        <button
          type="submit"
          className={styles.btnPrimary}
          disabled={guardando}
        >
          {guardando ? "Guardando…" : label}
        </button>
      </div>
    </div>
  );
}
