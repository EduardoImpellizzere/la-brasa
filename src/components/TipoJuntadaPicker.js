import { TIPOS_JUNTADA } from "@/lib/tipos";
import styles from "./TipoJuntadaPicker.module.css";

// Elegir el tipo de juntada con un clic. Son radios de verdad (teclado y
// lectores de pantalla), con forma de píldora.
export default function TipoJuntadaPicker({ value, onChange, name = "tipo" }) {
  return (
    <div className={styles.contenedor}>
      <div
        className={styles.opciones}
        role="radiogroup"
        aria-label="Tipo de juntada"
      >
        {TIPOS_JUNTADA.map((tipo) => (
          <label key={tipo.value} className={styles.opcion}>
            <input
              type="radio"
              className={styles.radio}
              name={name}
              value={tipo.value}
              checked={value === tipo.value}
              onChange={() => onChange(tipo.value)}
            />
            <span className={styles.pill}>
              <span aria-hidden="true">{tipo.emoji}</span> {tipo.label}
            </span>
          </label>
        ))}
      </div>
    </div>
  );
}
