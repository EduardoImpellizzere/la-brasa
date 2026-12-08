import { notFound } from "next/navigation";
import ItemForm from "./ItemForm";
import ItemEstadoSelect from "./ItemEstadoSelect";
import EditableRow from "@/components/EditableRow";
import styles from "./page.module.css";
import PageHeader from "@/components/PageHeader";

export default async function Page({ params }) {
  const { id } = await params;

  const [responseItems, responseAsado] = await Promise.all([
    fetch(`${process.env.NEXT_PUBLIC_URL}/api/asados/${id}/items`),
    fetch(`${process.env.NEXT_PUBLIC_URL}/api/asados/${id}`),
  ]);

  const dataItems = await responseItems.json();
  const dataAsado = await responseAsado.json();

  if (dataAsado.error) {
    notFound();
  }

  return (
    <>
      <PageHeader eyebrow={dataAsado.nombre} title="Quién lleva qué" />

      <div className={styles.content}>
        <div className={styles.section}>
          <ItemForm id={id} participantes={dataAsado.participantes} />
        </div>
        <div className={styles.section}>
          <div className={styles.sectionHeader}>
            <span className={styles.sectionTitle}>Items cargados</span>
          </div>
          <ul className={styles.participantList}>
            {dataItems.map((item) => (
              <EditableRow
                key={`${item.id}-${item.estado}`}
                className={styles.participantRow}
                deleteUrl={`/api/asados/${id}/items/${item.id}`}
                deleteConfirm={`¿Borrar "${item.nombre}"?`}
                editForm={
                  <ItemForm
                    id={id}
                    participantes={dataAsado.participantes}
                    item={item}
                  />
                }
              >
                <div className={styles.itemInfo}>
                  <span className={styles.participantName}>{item.nombre}</span>
                  <span className={styles.sectionMeta}>
                    {item.quien || "Sin asignar"}
                  </span>
                </div>

                <ItemEstadoSelect
                  asadoId={id}
                  itemId={item.id}
                  estado={item.estado}
                />
              </EditableRow>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}
