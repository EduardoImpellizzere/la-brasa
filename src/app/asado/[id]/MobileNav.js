"use client";

import { useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Calculator,
  Car,
  ClipboardList,
  Ellipsis,
  LayoutDashboard,
  ArrowLeft,
  Settings,
  Beef,
  Wallet,
  X,
} from "lucide-react";
import { cx } from "@/components/ui";
import styles from "./MobileNav.module.css";

// Navegación del celu: barra fija abajo con las 4 secciones de todos los días
// y "Más" con el resto. En escritorio no se muestra (está la sidebar).
// `cuenta` es el bloque de usuario/login, que viene armado del servidor.
export default function MobileNav({ id, esDueno, conCarne, cuenta }) {
  const pathname = usePathname();
  const dialogRef = useRef(null);
  const base = `/asado/${id}`;

  const tabs = [
    { href: base, label: "Resumen", Icon: LayoutDashboard },
    { href: `${base}/items`, label: "Quién lleva", Icon: ClipboardList },
    { href: `${base}/gastos`, label: "Gastos", Icon: Wallet },
    { href: `${base}/transporte`, label: "Transporte", Icon: Car },
  ];

  const extras = [
    { href: "/", label: "Mis juntadas", Icon: ArrowLeft },
    esDueno && {
      href: `${base}/editar`,
      label: "Editar y compartir",
      Icon: Settings,
    },
    conCarne && {
      href: `${base}/calculadora`,
      label: "Calculadora",
      Icon: Calculator,
    },
    conCarne && { href: `${base}/cortes`, label: "Guía de cortes", Icon: Beef },
  ].filter(Boolean);

  const enExtra = extras.some((e) => e.href !== "/" && pathname === e.href);

  function cerrar() {
    dialogRef.current?.close();
  }

  return (
    <>
      <nav className={styles.barra} aria-label="Secciones">
        {tabs.map(({ href, label, Icon }) => {
          const activo = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={cx(styles.tab, activo && styles.activo)}
              aria-current={activo ? "page" : undefined}
            >
              <Icon size={20} aria-hidden="true" />
              <span>{label}</span>
            </Link>
          );
        })}
        <button
          type="button"
          className={cx(styles.tab, enExtra && styles.activo)}
          onClick={() => dialogRef.current?.showModal()}
          aria-haspopup="dialog"
        >
          <Ellipsis size={20} aria-hidden="true" />
          <span>Más</span>
        </button>
      </nav>

      <dialog
        ref={dialogRef}
        className={styles.hoja}
        aria-label="Más opciones"
        // Tocar el fondo oscuro cierra (el click cae en el <dialog> mismo)
        onClick={(e) => e.target === e.currentTarget && cerrar()}
      >
        <div className={styles.hojaContenido}>
          <div className={styles.hojaHeader}>
            <span className={styles.hojaTitulo}>Más</span>
            <button
              type="button"
              className={styles.cerrar}
              onClick={cerrar}
              aria-label="Cerrar"
            >
              <X size={18} />
            </button>
          </div>

          <nav className={styles.lista}>
            {extras.map(({ href, label, Icon }) => (
              <Link
                key={href}
                href={href}
                className={cx(
                  styles.item,
                  pathname === href && href !== "/" && styles.activo,
                )}
                onClick={cerrar}
              >
                <Icon size={18} aria-hidden="true" />
                {label}
              </Link>
            ))}
          </nav>

          <div className={styles.cuenta}>{cuenta}</div>
        </div>
      </dialog>
    </>
  );
}
