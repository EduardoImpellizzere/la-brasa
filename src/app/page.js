import Image from "next/image";
import Link from "next/link";
import { Calendar, MapPin, Users } from "lucide-react";
import { ESTADOS_ASADO } from "@/lib/opciones";
import { formatearFecha, esFechaPasada } from "@/lib/fecha";
import PageHeader from "@/components/PageHeader";
import ChipByState from "@/components/ChipByState";
import NuevoAsadoForm from "./NuevoAsadoForm";
import styles from "./page.module.css";

// Próximos (y sin fecha) primero, del más cercano al más lejano;
// después los pasados, del más reciente al más viejo
function agruparAsados(asados) {
  const proximos = asados
    .filter((a) => !a.fecha || !esFechaPasada(a.fecha))
    .sort((a, b) => {
      if (!a.fecha) return 1;
      if (!b.fecha) return -1;
      return a.fecha.localeCompare(b.fecha);
    });
  const pasados = asados
    .filter((a) => a.fecha && esFechaPasada(a.fecha))
    .sort((a, b) => b.fecha.localeCompare(a.fecha));

  return { proximos, pasados };
}

function AsadoCard({ asado }) {
  const estado = ESTADOS_ASADO.find((e) => e.value === asado.estado);
  const chipState = asado.estado === "cancelado" ? "warning" : asado.estado;
  const personas = asado.total_participantes;

  return (
    <Link href={`/asado/${asado.id}`} className={styles.asadoCard}>
      <div className={styles.asadoCardHeader}>
        <span className={styles.asadoNombre}>{asado.nombre}</span>
        {estado && <ChipByState state={chipState} label={estado.label} />}
      </div>
      <div className={styles.asadoMeta}>
        <span>
          <Calendar size={12} />{" "}
          {asado.fecha ? formatearFecha(asado.fecha) : "Sin fecha"}
          {asado.hora && ` · ${asado.hora}hs`}
        </span>
        {asado.lugar && (
          <span>
            <MapPin size={12} /> {asado.lugar}
          </span>
        )}
        <span>
          <Users size={12} /> {personas}{" "}
          {personas === 1 ? "persona" : "personas"}
        </span>
      </div>
    </Link>
  );
}

function ListaAsados({ titulo, asados }) {
  if (asados.length === 0) return null;

  return (
    <section className={styles.grupo}>
      <h2 className={styles.grupoTitulo}>{titulo}</h2>
      <div className={styles.asadoList}>
        {asados.map((asado) => (
          <AsadoCard key={asado.id} asado={asado} />
        ))}
      </div>
    </section>
  );
}

export default async function Page() {
  const response = await fetch(`${process.env.NEXT_PUBLIC_URL}/api/asados`);
  const asados = response.ok ? await response.json() : [];
  const { proximos, pasados } = agruparAsados(asados);
  const hayAsados = asados.length > 0;

  return (
    <div className={styles.screen}>
      <div className={styles.logo}>
        <div className={styles.logoIcon}>
          <Image src="/logo.svg" alt="La Brasa logo" width={60} height={60} />
        </div>
        <div className={styles.logoText}>
          La<span>Brasa</span>
        </div>
      </div>

      <div className={hayAsados ? styles.grid : styles.container}>
        {hayAsados && (
          <div>
            <PageHeader eyebrow="Tus asados" title="Elegí un asado" />
            <ListaAsados titulo="Próximos" asados={proximos} />
            <ListaAsados titulo="Pasados" asados={pasados} />
          </div>
        )}

        <div className={hayAsados ? styles.formCard : undefined}>
          <PageHeader eyebrow="Nuevo asado" title="Planificá tu asado" />
          <NuevoAsadoForm />
        </div>
      </div>
    </div>
  );
}
