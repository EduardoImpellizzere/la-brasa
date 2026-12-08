import { ESTADOS_ITEM, ROLES_TRANSPORTE } from "@/lib/opciones";
import { formatearFecha, esFechaPasada } from "@/lib/fecha";
import { calcularCarne } from "@/lib/calculadora";
import Link from "next/link";
import { notFound } from "next/navigation";
import styles from "./page.module.css";
import { Calendar, MapPin, Clock, House } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import ChipByState from "@/components/ChipByState";

const MAX_ASIGNACIONES = 5;

const ROLE_STYLES = {
  conductor: styles.chipOk,
  pasajero_necesita: styles.chipWarn,
  pasajero_flexible: styles.chipPending,
  independiente: styles.chipPending,
};

function eyebrowSegunEstado(asado) {
  if (asado.estado === "cancelado") return "Asado cancelado";
  if (asado.fecha && esFechaPasada(asado.fecha)) return "Asado pasado";
  return "Próximo asado";
}

export default async function Page({ params }) {
  const { id } = await params;

  const [responseAsado, responseGastos, responseItems, responseTransporte] =
    await Promise.all([
      fetch(`${process.env.NEXT_PUBLIC_URL}/api/asados/${id}`),
      fetch(`${process.env.NEXT_PUBLIC_URL}/api/asados/${id}/gastos`),
      fetch(`${process.env.NEXT_PUBLIC_URL}/api/asados/${id}/items`),
      fetch(`${process.env.NEXT_PUBLIC_URL}/api/asados/${id}/transporte`),
    ]);

  const dataAsado = await responseAsado.json();

  if (!dataAsado || dataAsado.error || !dataAsado.id) {
    notFound();
  }

  const dataGastos = await responseGastos.json();
  const dataItems = await responseItems.json();
  const dataTransporte = await responseTransporte.json();

  const totalPersonas = dataAsado.participantes.length;
  const totalGastosCargados = dataGastos.expenses.length;
  const { totalKg } = calcularCarne(totalPersonas, "normal");
  const totalItems = dataItems.length;
  const itemsConfirmados = dataItems.filter(
    (item) => item.estado === "confirmado" || item.estado === "comprado",
  ).length;
  const progreso =
    totalItems > 0 ? Math.round((itemsConfirmados / totalItems) * 100) : 0;
  const necesitanTransporte = dataTransporte.filter(
    (t) => t.rol === "pasajero_necesita",
  ).length;

  const lugar = dataAsado.lugar?.trim();
  const mapsUrl = lugar
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lugar)}`
    : null;

  const detalles = [
    dataAsado.fecha && (
      <span key="fecha">
        <Calendar size={14} /> {formatearFecha(dataAsado.fecha)}
      </span>
    ),
    dataAsado.hora && (
      <span key="hora">
        <Clock size={14} /> {dataAsado.hora}hs
      </span>
    ),
    lugar && (
      <span key="lugar">
        <MapPin size={14} /> {lugar}
      </span>
    ),
  ].filter(Boolean);

  return (
    <>
      <PageHeader
        eyebrow={eyebrowSegunEstado(dataAsado)}
        title={dataAsado.nombre}
        subtitle={
          detalles.length > 0 ? (
            <span className={styles.detalles}>
              {detalles.flatMap((d, i) => (i > 0 ? [" · ", d] : [d]))}
            </span>
          ) : null
        }
      />

      <div className={styles.cards}>
        <div className={styles.card}>
          <div className={styles.cardValue}>{totalPersonas}</div>
          <div className={styles.cardLabel}>
            {totalPersonas === 1 ? "Persona anotada" : "Personas anotadas"}
          </div>
          {necesitanTransporte > 0 && (
            <ChipByState
              state="warning"
              label={`${necesitanTransporte} ${necesitanTransporte === 1 ? "necesita" : "necesitan"} transporte`}
            />
          )}
        </div>

        <div className={styles.card}>
          <div className={styles.cardValue}>
            € {dataGastos.summary.totalCost}
          </div>
          <div className={styles.cardLabel}>Gastado hasta ahora</div>
          <ChipByState
            state="pendiente"
            label={`${totalGastosCargados} ${totalGastosCargados === 1 ? "gasto cargado" : "gastos cargados"}`}
          />
        </div>

        <div className={styles.card}>
          <div className={styles.cardValue}>{totalKg} kg</div>
          <div className={styles.cardLabel}>de carne calculados</div>
        </div>
      </div>

      <div className={styles.content}>
        <div className={styles.contentLeft}>
          <div className={styles.section}>
            <div className={styles.sectionHeader}>
              <span className={styles.sectionTitle}>Progreso general</span>
              <span className={styles.sectionMeta}>
                {itemsConfirmados} de {totalItems} items listos
              </span>
            </div>
            <div className={styles.progressRow}>
              <span className={styles.sectionMeta}>Items confirmados</span>
              <span className={styles.sectionMeta}>{progreso}%</span>
            </div>
            <div className={styles.progressTrack}>
              <div
                className={styles.progressFill}
                style={{ width: `${progreso}%` }}
              />
            </div>
            <div className={styles.chips}>
              {dataItems.map((item) => (
                <ChipByState
                  key={item.id}
                  state={item.estado}
                  label={item.nombre}
                />
              ))}
            </div>
          </div>

          <div className={styles.section}>
            <div className={styles.sectionHeader}>
              <div className={styles.sectionTitle}>Asignaciones</div>
              <Link className={styles.sectionLink} href={`/asado/${id}/items`}>
                {totalItems > MAX_ASIGNACIONES
                  ? `Ver todo (${totalItems})`
                  : totalItems > 0
                    ? "Ver todo"
                    : "Agregar items"}
              </Link>
            </div>
            {totalItems === 0 ? (
              <p className={styles.empty}>Todavía no hay items cargados.</p>
            ) : (
              <ul className={styles.participantList}>
                {dataItems.slice(0, MAX_ASIGNACIONES).map((item) => (
                  <li key={item.id} className={styles.participantRow}>
                    <div className={styles.itemInfo}>
                      <span className={styles.participantName}>
                        {item.nombre}
                      </span>
                      <span className={styles.sectionMeta}>
                        {item.quien || "Sin asignar"}
                      </span>
                    </div>

                    <ChipByState
                      state={item.estado}
                      label={
                        ESTADOS_ITEM.find((e) => e.value === item.estado)?.label
                      }
                    />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className={styles.contentRight}>
          <div className={styles.section}>
            <div className={styles.sectionHeader}>
              <div className={styles.sectionTitle}>Ubicación</div>
              {mapsUrl ? (
                <a
                  className={styles.sectionLink}
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Abrir en Maps
                </a>
              ) : (
                <Link
                  className={styles.sectionLink}
                  href={`/asado/${id}/editar`}
                >
                  Agregar lugar
                </Link>
              )}
            </div>
            <div className={styles.locationRow}>
              <div className={styles.sectionMeta}>
                <House size={10} /> {lugar || "Sin lugar definido"}
              </div>
            </div>
          </div>

          <div className={styles.section}>
            <div className={styles.sectionHeader}>
              <div className={styles.sectionTitle}>Participantes</div>
              <Link className={styles.sectionLink} href={`/asado/${id}/editar`}>
                + Agregar
              </Link>
            </div>

            {totalPersonas === 0 ? (
              <p className={styles.empty}>Todavía no hay nadie anotado.</p>
            ) : (
              <ul className={styles.participantList}>
                {dataAsado.participantes.map((person, index) => {
                  const lleva = dataItems
                    .filter((item) => item.quien === person)
                    .map((item) => item.nombre);
                  const transporte = dataTransporte.find(
                    (t) => t.nombre === person,
                  );

                  return (
                    <li
                      key={`${person}-${index}`}
                      className={styles.participantRow}
                    >
                      <div className={styles.avatar}>
                        {person.charAt(0).toUpperCase()}
                      </div>
                      <div className={styles.itemInfo}>
                        <span className={styles.participantName}>{person}</span>
                        <span className={styles.sectionMeta}>
                          {lleva.length > 0
                            ? `Lleva: ${lleva.join(", ")}`
                            : "Todavía no lleva nada"}
                        </span>
                      </div>
                      {transporte && (
                        <span
                          className={`${styles.chip} ${ROLE_STYLES[transporte.rol]}`}
                        >
                          {
                            ROLES_TRANSPORTE.find(
                              (r) => r.value === transporte.rol,
                            )?.label
                          }
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
