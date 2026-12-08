import GastosForm from "./GastosForm";
import { calcularDeudas } from "@/lib/gastos";
import EditableRow from "@/components/EditableRow";
import PageHeader from "@/components/PageHeader";
import ChipByState from "@/components/ChipByState";
import { Avatar, Row, RowInfo, Section } from "@/components/ui";
import styles from "./page.module.css";

export default async function Page({ params }) {
  const { id } = await params;

  const [responseGastos, responseAsado] = await Promise.all([
    fetch(`${process.env.NEXT_PUBLIC_URL}/api/asados/${id}/gastos`),
    fetch(`${process.env.NEXT_PUBLIC_URL}/api/asados/${id}`),
  ]);

  const dataGastos = await responseGastos.json();
  const dataAsado = await responseAsado.json();

  const { transacciones } = calcularDeudas(
    dataGastos.expenses,
    dataAsado.participantes,
  );

  return (
    <>
      <PageHeader eyebrow={dataAsado.nombre} title="Ingreso de Gastos" />

      <div className={styles.content}>
        <div className={styles.grid}>
          <div>
            <Section>
              <GastosForm id={id} participantes={dataAsado.participantes} />
            </Section>

            <Section
              title="Gastos cargados"
              aside={`Total: €${dataGastos.summary.totalCost}`}
            >
              {dataGastos.expenses.map((gasto) => (
                <EditableRow
                  as="div"
                  key={gasto.id}
                  deleteUrl={`/api/asados/${id}/gastos/${gasto.id}`}
                  deleteConfirm={`¿Borrar el gasto de ${gasto.quien} (€${gasto.monto})?`}
                  editForm={
                    <GastosForm
                      id={id}
                      participantes={dataAsado.participantes}
                      gasto={gasto}
                    />
                  }
                >
                  <Avatar name={gasto.quien} />
                  <RowInfo title={gasto.quien} meta={gasto.descripcion} />
                  <span className={styles.amount}>€{gasto.monto}</span>
                </EditableRow>
              ))}
            </Section>
          </div>

          <div>
            <Section title="Quién le debe a quién">
              {transacciones.map((t) => (
                <Row as="div" key={`${t.de}-${t.para}`}>
                  <RowInfo title={`${t.de} → ${t.para}`} />
                  <ChipByState state="warning" label={`€${t.monto}`} />
                </Row>
              ))}
            </Section>
          </div>
        </div>
      </div>
    </>
  );
}
