import { cx } from "./cx";
import styles from "./Form.module.css";

export function Form({ className, children, ...props }) {
  return (
    <form className={cx(styles.form, className)} {...props}>
      {children}
    </form>
  );
}

// Label en mayúsculas + el control que va debajo
export function Field({ label, className, children }) {
  return (
    <div className={cx(styles.field, className)}>
      {label && <label className={styles.label}>{label}</label>}
      {children}
    </div>
  );
}

// Dos campos lado a lado (ej: fecha y hora)
export function FieldRow({ children }) {
  return <div className={styles.fieldRow}>{children}</div>;
}

export function Input({ className, ...props }) {
  return <input className={cx(styles.control, className)} {...props} />;
}

export function Select({ className, options, children, ...props }) {
  return (
    <select className={cx(styles.control, styles.select, className)} {...props}>
      {options?.map((o) => {
        const { value, label } =
          typeof o === "string" ? { value: o, label: o } : o;
        return (
          <option key={value} value={value}>
            {label}
          </option>
        );
      })}
      {children}
    </select>
  );
}

export function FormError({ children }) {
  if (!children) return null;
  return <p className={styles.error}>{children}</p>;
}
