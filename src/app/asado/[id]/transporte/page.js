import TransporteForm from "./TransporteForm";
import { ROLES_TRANSPORTE, TIPOS_TRANSPORTE } from "@/lib/opciones";
import EditableRow from "@/components/EditableRow";
import PageHeader from "@/components/PageHeader";
import { Avatar, Chip, RowInfo, Section } from "@/components/ui";
import { CHIP_POR_ROL } from "./roles";
import styles from "./page.module.css";

function detalleConductor(item) {
  if (item.rol !== "conductor") return null;
  const tipo = TIPOS_TRANSPORTE.find((t) => t.value === item.tipo_transporte);
  const lugares = item.lugares_disponibles;
  return `${tipo?.label} · ${lugares} ${lugares === 1 ? "lugar libre" : "lugares libres"}`;
}

export default async function Page({ params }) {
  const { id } = await params;

  const [responseTransporte, responseAsado] = await Promise.all([
    fetch(`${process.env.NEXT_PUBLIC_URL}/api/asados/${id}/transporte`),
    fetch(`${process.env.NEXT_PUBLIC_URL}/api/asados/${id}`),
  ]);

  const dataTransportes = await responseTransporte.json();
  const dataAsado = await responseAsado.json();

  return (
    <>
      <PageHeader eyebrow={dataAsado.nombre} title="Como va cada uno?" />

      <div className={styles.content}>
        <Section>
          <TransporteForm id={id} participantes={dataAsado.participantes} />
        </Section>

        <Section title="Datos cargados">
          {dataTransportes.map((item) => (
            <EditableRow
              as="div"
              key={item.id}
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
              <Avatar name={item.nombre} />
              <RowInfo title={item.nombre} meta={detalleConductor(item)} />
              <Chip variant={CHIP_POR_ROL[item.rol]}>
                {ROLES_TRANSPORTE.find((r) => r.value === item.rol)?.label}
              </Chip>
            </EditableRow>
          ))}
        </Section>
      </div>
    </>
  );
}
