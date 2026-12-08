import Link from "next/link";
import { cx } from "./cx";
import styles from "./Button.module.css";

// variant: primary (naranja lleno), secondary (borde, texto naranja),
// neutral (borde, texto gris, ej. Cancelar) o danger (rojo)
export default function Button({
  variant = "primary",
  href,
  className,
  children,
  type = "button",
  ...props
}) {
  const clase = cx(styles.button, styles[variant], className);

  if (href) {
    return (
      <Link href={href} className={clase} {...props}>
        {children}
      </Link>
    );
  }

  return (
    <button type={type} className={clase} {...props}>
      {children}
    </button>
  );
}
