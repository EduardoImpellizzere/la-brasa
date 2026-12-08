import { notFound } from "next/navigation";
import EditableRow from "@/components/EditableRow";
import GastosForm from "./GastosForm";
import styles from "./page.module.css";
import { calcularDeudas } from "@/lib/gastos";
import PageHeader from "@/components/PageHeader";
import ChipByState from "@/components/ChipByState";

export default async function Page({ params }) {
  const { id } = await params;

  const [responseGastos, responseAsado] = await Promise.all([
    fetch(`${process.env.NEXT_PUBLIC_URL}/api/asados/${id}/gastos`),
    fetch(`${process.env.NEXT_PUBLIC_URL}/api/asados/${id}`),
  ]);

  const dataGastos = await responseGastos.json();
  const dataAsado = await responseAsado.json();

  if (dataAsado.error) {
    notFound();
  }

  const { transacciones } = calcularDeudas(
    dataGastos.expenses,
    dataAsado.participantes,
  );

  return (
    <>
      <PageHeader eyebrow={dataAsado.nombre} title="Ingreso de Gastos" />

      <div className={styles.content}>
        <div className={styles.grid}>
          <div className={styles.gridLeft}>
            <div className={styles.section}>
              <GastosForm id={id} participantes={dataAsado.participantes} />
            </div>

            <div className={styles.section}>
              <div className={styles.sectionHeader}>
                <span className={styles.sectionTitle}>Gastos cargados</span>
                <span className={styles.sectionMeta}>
                  Total: €{dataGastos.summary.totalCost}
                </span>
              </div>
              {dataGastos.expenses.map((gasto) => (
                <EditableRow
                  as="div"
                  key={gasto.id}
                  className={styles.participantRow}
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
                  <div className={styles.avatar}>
                    {gasto.quien.charAt(0).toUpperCase()}
                  </div>
                  <div className={styles.itemInfo}>
                    <span className={styles.participantName}>
                      {gasto.quien}
                    </span>
                    <span className={styles.sectionMeta}>
                      {gasto.descripcion}
                    </span>
                  </div>
                  <span className={styles.amount}>€{gasto.monto}</span>
                </EditableRow>
              ))}
            </div>
          </div>

          <div className={styles.gridRight}>
            <div className={styles.section}>
              <div className={styles.sectionHeader}>
                <span className={styles.sectionTitle}>
                  Quién le debe a quién
                </span>
              </div>
              {transacciones.map((t, index) => (
                <div key={index} className={styles.participantRow}>
                  <div className={styles.itemInfo}>
                    <span className={styles.participantName}>
                      {t.de} → {t.para}
                    </span>
                  </div>
                  <ChipByState state="warning" label={`€${t.monto}`} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
