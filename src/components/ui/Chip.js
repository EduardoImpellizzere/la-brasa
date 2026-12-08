import { cx } from "./cx";
import styles from "./Chip.module.css";

// variant: ok (verde), warn (rojo) o pending (gris)
export default function Chip({ variant = "pending", check, children }) {
  return (
    <span className={cx(styles.chip, styles[variant])}>
      {check && "✓"} {children}
    </span>
  );
}
