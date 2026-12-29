"use client";

import { createContext, useContext, useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Trash2 } from "lucide-react";
import { cx, rowClassName } from "./ui";
import styles from "./EditableRow.module.css";

// También lo usan otras tarjetas editables en el lugar (ej. Ubicación del
// resumen): con este contexto, FormActions muestra "Cancelar" y lo cierra
export const EditRowContext = createContext(null);

// Para que un formulario sepa si está editando una fila y pueda cerrarla
export function useEditRow() {
  return useContext(EditRowContext);
}

export default function EditableRow({
  as: Tag = "li",
  className = rowClassName,
  children,
  editForm,
  deleteUrl,
  // Con texto, el botón lo muestra en lugar del tacho (ej. "Deshacer")
  deleteLabel,
  deleteConfirm = "¿Seguro que querés borrarlo?",
}) {
  const [editando, setEditando] = useState(false);
  const [borrando, setBorrando] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  async function handleDelete() {
    if (!window.confirm(deleteConfirm)) return;

    setBorrando(true);
    setError("");
    try {
      const response = await fetch(deleteUrl, { method: "DELETE" });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || "No se pudo borrar");
      }
      router.refresh();
    } catch (e) {
      setError(e.message);
      setBorrando(false);
    }
  }

  if (editando) {
    return (
      <Tag className={styles.editing}>
        <EditRowContext.Provider value={{ close: () => setEditando(false) }}>
          {editForm}
        </EditRowContext.Provider>
      </Tag>
    );
  }

  return (
    <Tag className={cx(className, borrando && styles.borrando)}>
      {children}
      <div className={styles.actions}>
        {editForm && (
          <button
            type="button"
            className={styles.iconBtn}
            onClick={() => setEditando(true)}
            aria-label="Editar"
            title="Editar"
          >
            <Pencil size={14} />
          </button>
        )}
        {deleteUrl && (
          <button
            type="button"
            className={cx(
              styles.iconBtn,
              styles.danger,
              deleteLabel && styles.textBtn,
            )}
            onClick={handleDelete}
            disabled={borrando}
            aria-label={deleteLabel ?? "Borrar"}
            title={deleteLabel ?? "Borrar"}
          >
            {deleteLabel ?? <Trash2 size={14} />}
          </button>
        )}
      </div>
      {error && <p className={styles.error}>{error}</p>}
    </Tag>
  );
}
