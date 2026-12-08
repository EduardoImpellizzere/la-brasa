import { cx } from "./cx";
import { Meta } from "./Text";
import styles from "./Section.module.css";

// Tarjeta blanca con título opcional y algo a la derecha (texto o link)
export default function Section({ title, aside, className, children }) {
  return (
    <section className={cx(styles.section, className)}>
      {(title || aside) && (
        <div className={styles.header}>
          {title && <span className={styles.title}>{title}</span>}
          {typeof aside === "string" ? <Meta>{aside}</Meta> : aside}
        </div>
      )}
      {children}
    </section>
  );
}
