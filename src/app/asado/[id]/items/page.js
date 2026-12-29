import { notFound } from "next/navigation";
import ItemForm from "./ItemForm";
import ItemEstadoSelect from "./ItemEstadoSelect";
import EditableRow from "@/components/EditableRow";
import PageHeader from "@/components/PageHeader";
import { cx, List, RowInfo, rowClassName, Section } from "@/components/ui";
import { getAsado, getGrupos, getItems } from "@/lib/data";
import { nombreQuienLleva } from "@/lib/grupos";
import styles from "./page.module.css";

// Más largo que esto no entra en el celu al lado del estado y los botones
const MAX_NOMBRE_CORTO = 12;

export default async function Page({ params }) {
  const { id } = await params;

  const [dataItems, dataAsado, grupos] = await Promise.all([
    getItems(id),
    getAsado(id),
    getGrupos(id),
  ]);
  if (!dataAsado) notFound();

  return (
    <>
      <PageHeader eyebrow={dataAsado.nombre} title="Quién lleva qué" />

      <div className={styles.content}>
        <Section>
          <ItemForm id={id} participantes={dataAsado.participantes} />
        </Section>

        <Section title="Items cargados">
          <List>
            {dataItems.map((item) => {
              const lleva = nombreQuienLleva(grupos, item.quien);
              return (
                <EditableRow
                  key={`${item.id}-${item.estado}`}
                  className={cx(
                    rowClassName,
                    lleva.length > MAX_NOMBRE_CORTO && styles.nombreLargo,
                  )}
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
                  <RowInfo title={item.nombre} meta={lleva} />
                  <ItemEstadoSelect
                    asadoId={id}
                    itemId={item.id}
                    estado={item.estado}
                  />
                </EditableRow>
              );
            })}
          </List>
        </Section>
      </div>
    </>
  );
}
