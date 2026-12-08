import { notFound } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import EditableRow from "@/components/EditableRow";
import AsadoDatosForm from "./AsadoDatosForm";
import ParticipanteForm from "./ParticipanteForm";
import BorrarAsado from "./BorrarAsado";
import styles from "./page.module.css";

export default async function Page({ params }) {
  const { id } = await params;

  const [responseAsado, responseParticipantes] = await Promise.all([
    fetch(`${process.env.NEXT_PUBLIC_URL}/api/asados/${id}`),
    fetch(`${process.env.NEXT_PUBLIC_URL}/api/asados/${id}/participantes`),
  ]);

  const dataAsado = await responseAsado.json();
  const participantes = await responseParticipantes.json();

  if (!dataAsado || dataAsado.error || !dataAsado.id) {
    notFound();
  }

  return (
    <>
      <PageHeader eyebrow={dataAsado.nombre} title="Editar asado" />

      <div className={styles.content}>
        <div className={styles.section}>
          <div className={styles.sectionHeader}>
            <span className={styles.sectionTitle}>Datos</span>
          </div>
          <AsadoDatosForm asado={dataAsado} />
        </div>

        <div className={styles.section}>
          <div className={styles.sectionHeader}>
            <span className={styles.sectionTitle}>Participantes</span>
            <span className={styles.sectionMeta}>
              {participantes.length} en la lista
            </span>
          </div>

          <ParticipanteForm id={id} />

          <ul className={styles.list}>
            {participantes.map((p) => (
              <EditableRow
                key={p.id}
                className={styles.row}
                deleteUrl={`/api/asados/${id}/participantes/${p.id}`}
                deleteConfirm={`¿Sacar a ${p.nombre} del asado? Sus items quedan sin asignar y se borra su transporte.`}
                editForm={<ParticipanteForm id={id} participante={p} />}
              >
                <div className={styles.avatar}>
                  {p.nombre.charAt(0).toUpperCase()}
                </div>
                <span className={styles.name}>{p.nombre}</span>
              </EditableRow>
            ))}
          </ul>
        </div>

        <div className={`${styles.section} ${styles.danger}`}>
          <div className={styles.sectionHeader}>
            <span className={styles.sectionTitle}>Zona peligrosa</span>
          </div>
          <p className={styles.sectionMeta}>
            Borra el asado con todos sus items, gastos, transporte y
            participantes. No se puede deshacer.
          </p>
          <BorrarAsado id={id} nombre={dataAsado.nombre} />
        </div>
      </div>
    </>
  );
}
