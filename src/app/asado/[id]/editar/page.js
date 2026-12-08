import { notFound } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import EditableRow from "@/components/EditableRow";
import { Avatar, List, Meta, RowInfo, Section } from "@/components/ui";
import AsadoDatosForm from "./AsadoDatosForm";
import ParticipanteForm from "./ParticipanteForm";
import BorrarAsado from "./BorrarAsado";
import CompartirLink from "./CompartirLink";
import { getUrlBase } from "@/lib/url";
import { getAsado, getParticipantes } from "@/lib/data";
import styles from "./page.module.css";

export default async function Page({ params }) {
  const { id } = await params;

  const [dataAsado, participantes, urlBase] = await Promise.all([
    getAsado(id),
    getParticipantes(id),
    getUrlBase(),
  ]);
  // Solo el dueño edita: para los invitados esta página no existe
  if (!dataAsado || dataAsado.acceso !== "dueno") notFound();

  return (
    <>
      <PageHeader eyebrow={dataAsado.nombre} title="Editar y compartir" />

      <div className={styles.content}>
        <Section title="Compartir con amigos">
          <CompartirLink
            id={id}
            link={`${urlBase}/invitacion/${dataAsado.token_compartir}`}
          />
        </Section>

        <Section title="Datos">
          <AsadoDatosForm asado={dataAsado} />
        </Section>

        <Section
          title="Participantes"
          aside={`${participantes.length} en la lista`}
        >
          <ParticipanteForm id={id} />

          <List className={styles.list}>
            {participantes.map((p) => (
              <EditableRow
                key={p.id}
                deleteUrl={`/api/asados/${id}/participantes/${p.id}`}
                deleteConfirm={`¿Sacar a ${p.nombre} del asado? Sus items quedan sin asignar y se borra su transporte.`}
                editForm={<ParticipanteForm id={id} participante={p} />}
              >
                <Avatar name={p.nombre} />
                <RowInfo title={p.nombre} />
              </EditableRow>
            ))}
          </List>
        </Section>

        <Section title="Zona peligrosa" className={styles.danger}>
          <Meta as="p">
            Borra el asado con todos sus items, gastos, transporte y
            participantes. No se puede deshacer.
          </Meta>
          <BorrarAsado id={id} nombre={dataAsado.nombre} />
        </Section>
      </div>
    </>
  );
}
