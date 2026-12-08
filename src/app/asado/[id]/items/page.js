import ItemForm from "./ItemForm";
import ItemEstadoSelect from "./ItemEstadoSelect";
import EditableRow from "@/components/EditableRow";
import PageHeader from "@/components/PageHeader";
import { List, RowInfo, Section } from "@/components/ui";
import styles from "./page.module.css";

export default async function Page({ params }) {
  const { id } = await params;

  const [responseItems, responseAsado] = await Promise.all([
    fetch(`${process.env.NEXT_PUBLIC_URL}/api/asados/${id}/items`),
    fetch(`${process.env.NEXT_PUBLIC_URL}/api/asados/${id}`),
  ]);

  const dataItems = await responseItems.json();
  const dataAsado = await responseAsado.json();

  return (
    <>
      <PageHeader eyebrow={dataAsado.nombre} title="Quién lleva qué" />

      <div className={styles.content}>
        <Section>
          <ItemForm id={id} participantes={dataAsado.participantes} />
        </Section>

        <Section title="Items cargados">
          <List>
            {dataItems.map((item) => (
              <EditableRow
                key={`${item.id}-${item.estado}`}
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
                <RowInfo
                  title={item.nombre}
                  meta={item.quien || "Sin asignar"}
                />
                <ItemEstadoSelect
                  asadoId={id}
                  itemId={item.id}
                  estado={item.estado}
                />
              </EditableRow>
            ))}
          </List>
        </Section>
      </div>
    </>
  );
}
