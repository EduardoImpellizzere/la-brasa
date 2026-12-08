"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { Avatar, cx } from "./ui";
import styles from "./UserMenu.module.css";

// Nombre/foto de quien está logueado y botón para salir.
// compacto: en pantallas angostas muestra solo la foto (el nombre queda en el
// title y para lectores de pantalla)
export default function UserMenu({ usuario, compacto = false }) {
  const [saliendo, setSaliendo] = useState(false);
  const router = useRouter();

  async function salir() {
    setSaliendo(true);
    await authClient.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <div
      className={cx(styles.menu, compacto && styles.compacto)}
      title={compacto ? usuario.name : undefined}
    >
      {usuario.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          className={styles.foto}
          src={usuario.image}
          alt=""
          referrerPolicy="no-referrer"
        />
      ) : (
        <Avatar name={usuario.name} />
      )}
      <span className={styles.nombre}>{usuario.name}</span>
      <button
        type="button"
        className={styles.salir}
        onClick={salir}
        disabled={saliendo}
        aria-label="Salir"
        title="Salir"
      >
        <LogOut size={14} />
      </button>
    </div>
  );
}
