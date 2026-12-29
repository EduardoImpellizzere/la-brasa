import { ESTADOS_ITEM, ROLES_TRANSPORTE } from "@/lib/opciones";
import { formatearFecha, esFechaPasada } from "@/lib/fecha";
import { calcularCarne } from "@/lib/calculadora";
import { notFound } from "next/navigation";
import {
  getAsado,
  getGastos,
  getGrupos,
  getItems,
  getTransporte,
} from "@/lib/data";
import { grupoDe, nombreQuienLleva, unirNombres } from "@/lib/grupos";
import { formatearEuros } from "@/lib/moneda";
import { palabras, tieneCarne } from "@/lib/tipos";
import { nombreLugar } from "@/lib/lugar";
import UbicacionCard from "./UbicacionCard";
import styles from "./page.module.css";
import { Calendar, MapPin, Clock } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import ChipByState from "@/components/ChipByState";
import {
  Avatar,
  Chip,
  Empty,
  List,
  Meta,
  Row,
  RowInfo,
  Section,
  TextLink,
} from "@/components/ui";
import { CHIP_POR_ROL } from "./transporte/roles";

const MAX_ITEMS_RESUMEN = 5;

function eyebrowSegunEstado(asado) {
  const p = palabras(asado);
  if (asado.estado === "cancelado") return p.cancelado;
  if (asado.fecha && esFechaPasada(asado.fecha)) return p.pasado;
  return p.proximo;
}

export default async function Page({ params }) {
  const { id } = await params;

  const [dataAsado, dataGastos, dataItems, dataTransporte, grupos] =
    await Promise.all([
      getAsado(id),
      getGastos(id),
      getItems(id),
      getTransporte(id),
      getGrupos(id),
    ]);
  if (!dataAsado) notFound();
  const esDueno = dataAsado.acceso === "dueno";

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

  const lugar = nombreLugar(dataAsado);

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
            {formatearEuros(dataGastos.summary.totalCost)}
          </div>
          <div className={styles.cardLabel}>Gastado hasta ahora</div>
          <ChipByState
            state="pendiente"
            label={`${totalGastosCargados} ${totalGastosCargados === 1 ? "gasto cargado" : "gastos cargados"}`}
          />
        </div>

        {tieneCarne(dataAsado) ? (
          <div className={styles.card}>
            <div className={styles.cardValue}>{totalKg} kg</div>
            <div className={styles.cardLabel}>de carne calculados</div>
          </div>
        ) : (
          <div className={styles.card}>
            <div className={styles.cardValue}>
              {formatearEuros(dataGastos.summary.sharePerPerson)}
            </div>
            <div className={styles.cardLabel}>Gasto por persona</div>
          </div>
        )}
      </div>

      <div className={styles.content}>
        <div>
          <Section
            title="Progreso general"
            aside={`${itemsConfirmados} de ${totalItems} items listos`}
          >
            <div className={styles.progressRow}>
              <Meta>Items confirmados</Meta>
              <Meta>{progreso}%</Meta>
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
          </Section>

          <Section
            title="Quién lleva qué"
            aside={
              <TextLink href={`/asado/${id}/items`}>
                {totalItems > MAX_ITEMS_RESUMEN
                  ? `Ver todo (${totalItems})`
                  : totalItems > 0
                    ? "Ver todo"
                    : "+ Agregar"}
              </TextLink>
            }
          >
            {totalItems === 0 ? (
              <Empty>Todavía no hay items cargados.</Empty>
            ) : (
              <List>
                {dataItems.slice(0, MAX_ITEMS_RESUMEN).map((item) => (
                  <Row key={item.id}>
                    <RowInfo
                      title={item.nombre}
                      meta={nombreQuienLleva(grupos, item.quien)}
                    />
                    <ChipByState
                      state={item.estado}
                      label={
                        ESTADOS_ITEM.find((e) => e.value === item.estado)?.label
                      }
                    />
                  </Row>
                ))}
              </List>
            )}
          </Section>
        </div>

        <div>
          <UbicacionCard asado={dataAsado} puedeEditar={esDueno} />

          <Section
            title="Participantes"
            aside={
              esDueno ? (
                <TextLink href={`/asado/${id}/editar#participantes`}>
                  + Agregar
                </TextLink>
              ) : null
            }
          >
            {totalPersonas === 0 ? (
              <Empty>Todavía no hay nadie anotado.</Empty>
            ) : (
              <List>
                {dataAsado.participantes.map((person, index) => {
                  const integrantes = grupoDe(grupos, person)?.integrantes ?? [
                    person,
                  ];
                  const resto = integrantes.filter((i) => i !== person);
                  const lleva = dataItems
                    .filter((item) => integrantes.includes(item.quien))
                    .map((item) => item.nombre);
                  const transporte = dataTransporte.find(
                    (t) => t.nombre === person,
                  );

                  return (
                    <Row key={`${person}-${index}`}>
                      <Avatar name={person} />
                      <RowInfo
                        title={person}
                        meta={
                          lleva.length > 0
                            ? `Lleva${resto.length > 0 ? ` con ${unirNombres(resto)}` : ""}: ${lleva.join(", ")}`
                            : "Todavía no lleva nada"
                        }
                      />
                      {transporte && (
                        <Chip variant={CHIP_POR_ROL[transporte.rol]}>
                          {
                            ROLES_TRANSPORTE.find(
                              (r) => r.value === transporte.rol,
                            )?.label
                          }
                        </Chip>
                      )}
                    </Row>
                  );
                })}
              </List>
            )}
          </Section>
        </div>
      </div>
    </>
  );
}
