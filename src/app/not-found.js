import Image from "next/image";
import { Button } from "@/components/ui";
import styles from "./not-found.module.css";

export default function NotFound() {
  return (
    <div className={styles.screen}>
      <Image src="/logo.svg" alt="La Brasa logo" width={72} height={72} />
      <h1 className={styles.title}>No encontramos esa juntada</h1>
      <p className={styles.text}>
        Puede que el link esté mal o que se haya borrado.
      </p>
      <Button href="/" className={styles.link}>
        Volver a mis juntadas
      </Button>
    </div>
  );
}
