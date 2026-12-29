import { notFound } from "next/navigation";
import GastosForm from "./GastosForm";
import { calcularDeudas } from "@/lib/gastos";
import EditableRow from "@/components/EditableRow";
import PageHeader from "@/components/PageHeader";
import ChipByState from "@/components/ChipByState";
import {
  Avatar,
  cx,
  Row,
  rowClassName,
  RowInfo,
  Section,
} from "@/components/ui";
import { getAsado, getGastos, getGrupos } from "@/lib/data";
import { nombreConGrupo } from "@/lib/grupos";
import { formatearEuros } from "@/lib/moneda";
import styles from "./page.module.css";

// Más largo que esto no entra al lado del monto y los botones
const MAX_NOMBRE_CORTO = 12;

export default async function Page({ params }) {
  const { id } = await params;

  const [dataGastos, dataAsado, grupos] = await Promise.all([
    getGastos(id),
    getAsado(id),
    getGrupos(id),
  ]);
  if (!dataAsado) notFound();

  const { transacciones } = calcularDeudas(
    dataGastos.expenses,
    dataAsado.participantes,
    grupos,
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
              aside={`Total: ${formatearEuros(dataGastos.summary.totalCost)}`}
            >
              <div className={styles.gastos}>
                {dataGastos.expenses.map((gasto) => {
                  const pago = nombreConGrupo(grupos, gasto.quien);
                  return (
                    <EditableRow
                      as="div"
                      key={gasto.id}
                      className={cx(
                        rowClassName,
                        pago.length > MAX_NOMBRE_CORTO && styles.nombreLargo,
                      )}
                      deleteUrl={`/api/asados/${id}/gastos/${gasto.id}`}
                      deleteConfirm={`¿Borrar el gasto de ${pago} (${formatearEuros(gasto.monto)})?`}
                      editForm={
                        <GastosForm
                          id={id}
                          participantes={dataAsado.participantes}
                          gasto={gasto}
                        />
                      }
                    >
                      <Avatar name={pago} />
                      <RowInfo title={pago} meta={gasto.descripcion} />
                      <span className={styles.amount}>
                        {formatearEuros(gasto.monto)}
                      </span>
                    </EditableRow>
                  );
                })}
              </div>
            </Section>
          </div>

          <div>
            <Section title="Quién le debe a quién">
              {transacciones.map((t, index) => (
                <Row as="div" key={`${t.de}-${t.para}-${index}`}>
                  <RowInfo title={`${t.de} → ${t.para}`} />
                  <ChipByState
                    state="warning"
                    label={formatearEuros(t.monto)}
                  />
                </Row>
              ))}
            </Section>
          </div>
        </div>
      </div>
    </>
  );
}
