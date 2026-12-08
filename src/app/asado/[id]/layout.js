import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getAsado } from "@/lib/data";
import { getUsuario } from "@/lib/acceso";
import { googleConfigurado } from "@/lib/auth";
import { palabras, tieneCarne } from "@/lib/tipos";
import UserMenu from "@/components/UserMenu";
import LoginButton from "@/components/LoginButton";
import MobileNav from "./MobileNav";
import styles from "./layout.module.css";

export default async function Layout({ children, params }) {
  const { id } = await params;

  // Cubre todas las páginas del asado: id inválido, inexistente o sin
  // permiso → 404
  const [asado, usuario] = await Promise.all([getAsado(id), getUsuario()]);
  if (!asado) notFound();
  const esDueno = asado.acceso === "dueno";
  const conCarne = tieneCarne(asado);

  // Usuario o invitación a entrar: va en la sidebar y en el "Más" del celu
  const cuenta = usuario ? (
    <UserMenu usuario={usuario} />
  ) : (
    <>
      <p className={styles.invitado}>
        Estás como invitado. Entrá para organizar tus propias juntadas.
      </p>
      <LoginButton habilitado={googleConfigurado} volverA={`/asado/${id}`} />
    </>
  );

  return (
    <div className={styles.layout}>
      <aside className={styles.sidebar}>
        <Link className={styles.logoLink} href={`/asado/${id}`}>
          <header className={styles.logo}>
            <div className={styles.logoIcon}>
              <Image
                src="/logo.svg"
                alt="La Brasa logo"
                width={60}
                height={60}
              />
            </div>
            <div className={styles.logoText}>
              La<span>Brasa</span>
            </div>
          </header>
        </Link>

        <nav className={styles.nav}>
          <Link className={styles.navLink} href={`/`}>
            Mis juntadas
          </Link>
          <span className={styles.navLabel}>{palabras(asado).este}</span>
          <Link className={styles.navLink} href={`/asado/${id}`}>
            Resumen
          </Link>
          <Link className={styles.navLink} href={`/asado/${id}/items`}>
            Quién lleva qué
          </Link>
          <Link className={styles.navLink} href={`/asado/${id}/gastos`}>
            Gastos
          </Link>
          <Link className={styles.navLink} href={`/asado/${id}/transporte`}>
            Transporte
          </Link>
          {esDueno && (
            <Link className={styles.navLink} href={`/asado/${id}/editar`}>
              Editar y compartir
            </Link>
          )}

          {conCarne && (
            <>
              <span className={styles.navLabel}>Herramientas</span>
              <Link
                className={styles.navLink}
                href={`/asado/${id}/calculadora`}
              >
                Calculadora
              </Link>
              <Link className={styles.navLink} href={`/asado/${id}/cortes`}>
                Guía de cortes
              </Link>
            </>
          )}
        </nav>

        <div className={styles.cuenta}>{cuenta}</div>
      </aside>

      <main className={styles.main}>{children}</main>

      <MobileNav
        id={id}
        esDueno={esDueno}
        conCarne={conCarne}
        cuenta={cuenta}
      />
    </div>
  );
}
