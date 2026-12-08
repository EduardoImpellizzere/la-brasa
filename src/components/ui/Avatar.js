import styles from "./Avatar.module.css";

// Círculo con la inicial del nombre
export default function Avatar({ name = "" }) {
  return (
    <div className={styles.avatar} aria-hidden="true">
      {name.charAt(0).toUpperCase()}
    </div>
  );
}
