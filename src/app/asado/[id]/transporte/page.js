import { notFound } from "next/navigation";
import TransporteForm from "./TransporteForm";
import { ROLES_TRANSPORTE, TIPOS_TRANSPORTE } from "@/lib/opciones";
import EditableRow from "@/components/EditableRow";
import styles from "./page.module.css";
import PageHeader from "@/components/PageHeader";

export default async function Page({ params }) {
  const { id } = await params;

  const [responseTransporte, responseAsado] = await Promise.all([
    fetch(`${process.env.NEXT_PUBLIC_URL}/api/asados/${id}/transporte`),
    fetch(`${process.env.NEXT_PUBLIC_URL}/api/asados/${id}`),
  ]);

  const dataTransportes = await responseTransporte.json();
  const dataAsado = await responseAsado.json();

  const ROLE_STYLES = {
    conductor: styles.chipOk,
    pasajero_necesita: styles.chipWarn,
    pasajero_flexible: styles.chipPending,
    independiente: styles.chipPending,
  };

  if (dataAsado.error) {
    notFound();
  }

  return (
    <>
      <PageHeader eyebrow={dataAsado.nombre} title="Como va cada uno?" />

      <div className={styles.content}>
        <div className={styles.section}>
          <TransporteForm id={id} participantes={dataAsado.participantes} />
        </div>

        <div className={styles.section}>
          <div className={styles.sectionHeader}>
            <span className={styles.sectionTitle}>Datos cargados</span>
          </div>

          {dataTransportes.map((item) => (
            <EditableRow
              as="div"
              key={item.id}
              className={styles.participantRow}
              deleteUrl={`/api/asados/${id}/transporte/${item.id}`}
              deleteConfirm={`¿Borrar el transporte de ${item.nombre}?`}
              editForm={
                <TransporteForm
                  id={id}
                  participantes={dataAsado.participantes}
                  registro={item}
                />
              }
            >
              <div className={styles.avatar}>
                {item.nombre.charAt(0).toUpperCase()}
              </div>

              <div className={styles.itemInfo}>
                <span className={styles.participantName}>{item.nombre}</span>
                <span className={styles.sectionMeta}>
                  {item.rol === "conductor" &&
                    `${TIPOS_TRANSPORTE.find((t) => t.value === item.tipo_transporte)?.label} · ${item.lugares_disponibles} ${item.lugares_disponibles === 1 ? "lugar libre" : "lugares libres"}`}
                </span>
              </div>

              <span className={`${styles.chip} ${ROLE_STYLES[item.rol]}`}>
                {ROLES_TRANSPORTE.find((r) => r.value === item.rol)?.label}
              </span>
            </EditableRow>
          ))}
        </div>
      </div>
    </>
  );
}
