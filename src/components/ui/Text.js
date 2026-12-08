import Link from "next/link";
import { cx } from "./cx";
import styles from "./Text.module.css";

// Texto chico y gris: subtítulos, contadores, aclaraciones
export function Meta({ as: Tag = "span", className, children }) {
  return <Tag className={cx(styles.meta, className)}>{children}</Tag>;
}

// Link de texto naranja, para acciones dentro de una sección
export function TextLink({ href, external, className, children }) {
  const clase = cx(styles.link, className);
  if (external) {
    return (
      <a
        className={clase}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
      >
        {children}
      </a>
    );
  }
  return (
    <Link className={clase} href={href}>
      {children}
    </Link>
  );
}

// Igual que TextLink pero para acciones que no navegan (ej. "Editar" en una
// tarjeta)
export function TextButton({ className, children, ...props }) {
  return (
    <button
      type="button"
      className={cx(styles.link, styles.boton, className)}
      {...props}
    >
      {children}
    </button>
  );
}

// Mensaje cuando una lista o un formulario no tiene nada para mostrar
export function Empty({ children }) {
  return <p className={styles.empty}>{children}</p>;
}

export function Notice({ children }) {
  return <p className={styles.notice}>{children}</p>;
}
