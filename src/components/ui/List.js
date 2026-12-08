import { cx } from "./cx";
import styles from "./List.module.css";

export function List({ className, children }) {
  return <ul className={cx(styles.list, className)}>{children}</ul>;
}

// Fila con separador; el último elemento no lleva borde
export function Row({ as: Tag = "li", className, children }) {
  return <Tag className={cx(styles.row, className)}>{children}</Tag>;
}

// Título + subtítulo gris, ocupa el espacio libre de la fila
export function RowInfo({ title, meta }) {
  return (
    <div className={styles.info}>
      <span className={styles.title}>{title}</span>
      {meta && <span className={styles.meta}>{meta}</span>}
    </div>
  );
}

export const rowClassName = styles.row;
