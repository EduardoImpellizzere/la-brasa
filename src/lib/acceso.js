// Quién está mirando y qué puede hacer con cada asado.
//
// - dueño: quien creó el asado (logueado con Google). Puede todo.
// - invitado: abrió el link para compartir (/invitacion/<token>). Queda
//   guardado en una cookie y puede ver y cargar items, gastos y transporte,
//   pero no editar datos/participantes ni borrar el asado.
// - nadie más ve el asado: para el resto, no existe (404).

import { cache } from "react";
import { cookies, headers } from "next/headers";
import sql from "./db";
import { auth } from "./auth";
import { esUuid } from "./ids";

export const COOKIE_INVITACIONES = "asados_compartidos";
const MAX_INVITACIONES = 50;

export const getUsuario = cache(async () => {
  const sesion = await auth.api.getSession({ headers: await headers() });
  return sesion?.user ?? null;
});

// Tokens de los links que abrió este navegador
export const getTokensInvitacion = cache(async () => {
  const valor = (await cookies()).get(COOKIE_INVITACIONES)?.value;
  return parseTokens(valor);
});

export function parseTokens(valor) {
  try {
    const lista = JSON.parse(valor ?? "[]");
    return Array.isArray(lista)
      ? lista.filter((t) => typeof t === "string" && /^[0-9a-f]{32}$/.test(t))
      : [];
  } catch {
    return [];
  }
}

// Agrega un token a la lista (el más reciente primero, sin repetir)
export function sumarToken(tokens, nuevo) {
  return [nuevo, ...tokens.filter((t) => t !== nuevo)].slice(
    0,
    MAX_INVITACIONES,
  );
}

// "dueno", "invitado" o null
export const getAcceso = cache(async (asadoId) => {
  if (!esUuid(asadoId)) return null;

  const [asado] = await sql`
    SELECT creado_por, token_compartir FROM asados WHERE id = ${asadoId}
  `;
  if (!asado) return null;

  const usuario = await getUsuario();
  if (usuario && asado.creado_por === usuario.id) return "dueno";

  const tokens = await getTokensInvitacion();
  if (tokens.includes(asado.token_compartir)) return "invitado";

  return null;
});
