import Link from "next/link";
import { notFound } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import { Empty, List, Row, RowInfo, Section, TextLink } from "@/components/ui";
import { getTodosLosAsados } from "@/lib/data";
import { formatearFechaConAnio } from "@/lib/fecha";
import { getTipo } from "@/lib/tipos";
import styles from "./page.module.css";

function detalle({ fecha, dueno, creado_el }) {
  return [
    fecha ? formatearFechaConAnio(fecha) : "Sin fecha",
    dueno ? `Organiza ${dueno}` : "Sin dueño",
    `Creada el ${formatearFechaConAnio(creado_el)}`,
  ].join(" · ");
}

// Solo para administradores: para el resto, esta página no existe
export default async function Page() {
  const asados = await getTodosLosAsados();
  if (!asados) notFound();

  return (
    <main className={styles.screen}>
      <TextLink href="/" className={styles.volver}>
        ← Mis juntadas
      </TextLink>
      <PageHeader eyebrow="Administrador" title="Todas las juntadas" />
      <Section>
        {asados.length === 0 ? (
          <Empty>Todavía no hay juntadas</Empty>
        ) : (
          <List>
            {asados.map((asado) => (
              <Row key={asado.id}>
                <Link href={`/asado/${asado.id}`} className={styles.juntada}>
                  <RowInfo
                    title={`${getTipo(asado.tipo).emoji} ${asado.nombre}`}
                    meta={detalle(asado)}
                  />
                </Link>
              </Row>
            ))}
          </List>
        )}
      </Section>
    </main>
  );
}
