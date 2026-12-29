// Quién está mirando y qué puede hacer con cada asado.
//
// - dueño: quien creó el asado (logueado con Google). Puede todo.
//   Las cuentas de ADMIN_EMAILS tienen este acceso en todos los asados.
// - invitado: abrió el link para compartir (/invitacion/<token>). Queda
//   guardado en una cookie y puede ver y cargar items, gastos y transporte,
//   pero no editar datos/participantes ni borrar el asado.
// - nadie más ve el asado: para el resto, no existe (404).

import { cache } from "react";
import { cookies, headers } from "next/headers";
import sql from "./db";
import { auth } from "./auth";
import { esUuid } from "./ids";

const COOKIE_INVITACIONES = "asados_compartidos";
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

// Guarda la lista en la cookie (solo desde rutas: las páginas no pueden)
export async function guardarTokens(tokens) {
  (await cookies()).set(COOKIE_INVITACIONES, JSON.stringify(tokens), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
}

// Administrador: su email, verificado, está en ADMIN_EMAILS (separados por coma)
export function esAdministrador(usuario) {
  if (!usuario?.email || !usuario.emailVerified) return false;
  return (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .some((e) => e.trim().toLowerCase() === usuario.email.toLowerCase());
}

// "dueno" (quien lo creó o un administrador), "invitado" o null
export const getAcceso = cache(async (asadoId) => {
  if (!esUuid(asadoId)) return null;

  const [asado] = await sql`
    SELECT creado_por, token_compartir FROM asados WHERE id = ${asadoId}
  `;
  if (!asado) return null;

  const usuario = await getUsuario();
  if (usuario && asado.creado_por === usuario.id) return "dueno";
  if (esAdministrador(usuario)) return "dueno";

  const tokens = await getTokensInvitacion();
  if (tokens.includes(asado.token_compartir)) return "invitado";

  return null;
});
