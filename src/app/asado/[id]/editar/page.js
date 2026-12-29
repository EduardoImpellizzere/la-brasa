import { notFound } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import EditableRow from "@/components/EditableRow";
import { Avatar, List, Meta, RowInfo, Section } from "@/components/ui";
import AsadoDatosForm from "./AsadoDatosForm";
import ParticipanteForm from "./ParticipanteForm";
import GrupoForm from "./GrupoForm";
import BorrarAsado from "./BorrarAsado";
import CompartirLink from "./CompartirLink";
import { getUrlBase } from "@/lib/url";
import { getAsado, getGrupos, getParticipantes } from "@/lib/data";
import { grupoDe } from "@/lib/grupos";
import { palabras } from "@/lib/tipos";
import styles from "./page.module.css";

export default async function Page({ params }) {
  const { id } = await params;

  const [dataAsado, participantes, grupos, urlBase] = await Promise.all([
    getAsado(id),
    getParticipantes(id),
    getGrupos(id),
    getUrlBase(),
  ]);
  // Solo editan el dueño y los administradores: para los invitados esta
  // página no existe
  if (!dataAsado || dataAsado.acceso !== "dueno") notFound();
  const p = palabras(dataAsado);
  const sinGrupo = participantes.filter((x) => !grupoDe(grupos, x.nombre));

  return (
    <>
      <PageHeader eyebrow={dataAsado.nombre} title="Editar y compartir" />

      <div className={styles.content}>
        <Section title="Compartir con amigos">
          <CompartirLink
            id={id}
            link={`${urlBase}/invitacion/${dataAsado.token_compartir}`}
            el={p.el}
          />
        </Section>

        <Section title="Datos">
          <AsadoDatosForm asado={dataAsado} />
        </Section>

        <Section
          id="participantes"
          title="Participantes"
          aside={`${participantes.length} en la lista`}
        >
          <ParticipanteForm id={id} />

          <List className={styles.list}>
            {participantes.map((persona) => (
              <EditableRow
                key={persona.id}
                deleteUrl={`/api/asados/${id}/participantes/${persona.id}`}
                deleteConfirm={`¿Sacar a ${persona.nombre} de ${p.el}? Sus items quedan sin asignar y se borra su transporte.`}
                editForm={<ParticipanteForm id={id} participante={persona} />}
              >
                <Avatar name={persona.nombre} />
                <RowInfo title={persona.nombre} />
              </EditableRow>
            ))}
          </List>
        </Section>

        <Section title="Parejas y grupos">
          <Meta as="p">
            Quienes comparten gastos aparecen como una sola parte en las
            cuentas. Cada persona puede estar en un solo grupo.
          </Meta>
          {sinGrupo.length >= 2 && <GrupoForm id={id} personas={sinGrupo} />}

          <List className={styles.list}>
            {grupos.map((grupo) => (
              <EditableRow
                key={grupo.id}
                deleteUrl={`/api/asados/${id}/grupos/${grupo.id}`}
                deleteLabel="Deshacer"
                deleteConfirm={`¿Deshacer el grupo ${grupo.nombre}? Siguen como participantes, pero las cuentas vuelven a ser por persona.`}
              >
                <RowInfo title={grupo.nombre} />
              </EditableRow>
            ))}
          </List>
        </Section>

        <Section title="Zona peligrosa" className={styles.danger}>
          <Meta as="p">
            Borra {p.el} con todos sus items, gastos, transporte y
            participantes. No se puede deshacer.
          </Meta>
          <BorrarAsado id={id} nombre={dataAsado.nombre} etiqueta={`Borrar ${p.nombre}`} />
        </Section>
      </div>
    </>
  );
}
