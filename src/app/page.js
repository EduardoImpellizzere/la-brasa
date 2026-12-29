import Image from "next/image";
import Link from "next/link";
import { Calendar, MapPin, Users } from "lucide-react";
import { ESTADOS_ASADO } from "@/lib/opciones";
import { formatearFecha, esFechaPasada } from "@/lib/fecha";
import PageHeader from "@/components/PageHeader";
import ChipByState from "@/components/ChipByState";
import NuevoAsadoForm from "./NuevoAsadoForm";
import { getAsados } from "@/lib/data";
import { getTipo } from "@/lib/tipos";
import { nombreLugar } from "@/lib/lugar";
import { esAdministrador, getUsuario } from "@/lib/acceso";
import { googleConfigurado } from "@/lib/auth";
import LoginButton from "@/components/LoginButton";
import UserMenu from "@/components/UserMenu";
import { Button, Notice } from "@/components/ui";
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
  const tipo = getTipo(asado.tipo);
  const lugar = nombreLugar(asado);

  return (
    <Link href={`/asado/${asado.id}`} className={styles.asadoCard}>
      <div className={styles.asadoCardHeader}>
        <span className={styles.asadoNombre}>
          <span className={styles.tipoEmoji} title={tipo.label}>
            {tipo.emoji}
          </span>{" "}
          {asado.nombre}
        </span>
        <span className={styles.chips}>
          {!asado.es_dueno && (
            <ChipByState state="pendiente" label="Compartido" />
          )}
          {estado && <ChipByState state={chipState} label={estado.label} />}
        </span>
      </div>
      <div className={styles.asadoMeta}>
        <span>
          <Calendar size={12} />{" "}
          {asado.fecha ? formatearFecha(asado.fecha) : "Sin fecha"}
          {asado.hora && ` · ${asado.hora}hs`}
        </span>
        {lugar && (
          <span>
            <MapPin size={12} /> {lugar}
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

export default async function Page({ searchParams }) {
  const [asados, usuario, { invitacion }] = await Promise.all([
    getAsados(),
    getUsuario(),
    searchParams,
  ]);
  const { proximos, pasados } = agruparAsados(asados);
  const hayAsados = asados.length > 0;

  const avisoInvitacion = invitacion === "invalida" && (
    <Notice>
      Ese link para compartir ya no funciona: puede que lo hayan cambiado.
      Pedile uno nuevo a quien organiza.
    </Notice>
  );

  // Columna derecha: crear juntada si está logueado, si no, invitar a entrar
  const panel = usuario ? (
    <>
      <PageHeader eyebrow="Nueva juntada" title="Planificá tu juntada" />
      <NuevoAsadoForm />
    </>
  ) : (
    <div className={styles.bienvenida}>
      <PageHeader
        eyebrow="Organizá tus juntadas"
        title="Quién va, quién lleva qué y quién le debe a quién"
      />
      <p className={styles.bienvenidaTexto}>
        Entrá con tu cuenta de Google para armar asados, cumples o cualquier
        juntada y compartirlos con tus amigos. Ellos no necesitan cuenta: les mandás un link y listo.
      </p>
      <LoginButton habilitado={googleConfigurado} />
    </div>
  );

  return (
    <div className={styles.screen}>
      <header className={styles.topbar}>
        <div className={styles.logo}>
          <div className={styles.logoIcon}>
            <Image src="/logo.svg" alt="La Brasa logo" width={60} height={60} />
          </div>
          <div className={styles.logoText}>
            La<span>Brasa</span>
          </div>
        </div>
        {usuario && (
          <div className={styles.usuario}>
            <UserMenu usuario={usuario} compacto />
          </div>
        )}
      </header>

      {esAdministrador(usuario) && (
        <div className={styles.administrador}>
          <Button variant="secondary" href="/todas-las-juntadas">
            Todas las juntadas
          </Button>
        </div>
      )}

      <div className={hayAsados ? styles.grid : styles.container}>
        {hayAsados && (
          <div>
            {avisoInvitacion}
            <PageHeader
              eyebrow={usuario ? "Tus juntadas" : "Te compartieron"}
              title="Elegí una juntada"
            />
            <ListaAsados titulo="Próximos" asados={proximos} />
            <ListaAsados titulo="Pasados" asados={pasados} />
          </div>
        )}

        <div className={hayAsados ? styles.formCard : undefined}>
          {!hayAsados && avisoInvitacion}
          {panel}
        </div>
      </div>
    </div>
  );
}
