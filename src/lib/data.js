// Lecturas de la base. Las usan tanto las páginas (Server Components)
// como las rutas de la API, así las consultas viven en un solo lugar.
//
// connection() marca la ruta como dinámica: estos datos cambian todo el
// tiempo y no tienen que quedar congelados en el build.
// cache() comparte el resultado dentro de un mismo request: el layout y
// la página piden el asado y la base se consulta una sola vez.

import { cache } from "react";
import { connection } from "next/server";
import sql from "./db";
import { armarGrupos } from "./grupos";
import { esUuid } from "./ids";
import {
  esAdministrador,
  getAcceso,
  getTokensInvitacion,
  getUsuario,
} from "./acceso";

// Los asados que puede ver quien está mirando: los suyos (si está
// logueado) y los que le compartieron por link. es_dueno dice cuáles son suyos.
export const getAsados = cache(async () => {
  await connection();
  const [usuario, tokens] = await Promise.all([
    getUsuario(),
    getTokensInvitacion(),
  ]);
  if (!usuario && tokens.length === 0) return [];

  const usuarioId = usuario?.id ?? null;
  return sql`
    SELECT a.*,
      (a.creado_por IS NOT NULL AND a.creado_por = ${usuarioId}) AS es_dueno,
      (SELECT COUNT(*) FROM participantes p WHERE p.asado_id = a.id)::int
        AS total_participantes
    FROM asados a
    WHERE (a.creado_por IS NOT NULL AND a.creado_por = ${usuarioId})
       OR a.token_compartir = ANY(${tokens})
    ORDER BY a.creado_en DESC
  `;
});

// Todos los asados de la app, solo para administradores: para el resto, null.
// Trae las columnas justas, sin el token para compartir ni emails. dueno es
// null si nadie lo creó con cuenta o si esa cuenta ya no existe.
export const getTodosLosAsados = cache(async () => {
  await connection();
  if (!esAdministrador(await getUsuario())) return null;

  return sql`
    SELECT a.id, a.nombre, a.tipo, a.fecha, u."name" AS dueno,
      to_char(a.creado_en, 'YYYY-MM-DD') AS creado_el
    FROM asados a
    LEFT JOIN "user" u ON u."id" = a.creado_por
    ORDER BY a.creado_en DESC
  `;
});

// El asado con la lista de nombres de participantes y el acceso de quien
// mira ("dueno" o "invitado"), o null si no existe o no tiene permiso
export const getAsado = cache(async (id) => {
  await connection();
  const acceso = await getAcceso(id);
  if (!acceso) return null;

  const [asado] = await sql`SELECT * FROM asados WHERE id = ${id}`;
  if (!asado) return null;

  const participantes = await sql`
    SELECT nombre FROM participantes WHERE asado_id = ${id} ORDER BY nombre
  `;
  return {
    ...asado,
    acceso,
    participantes: participantes.map((p) => p.nombre),
  };
});

export const existeAsado = cache(async (id) => {
  await connection();
  if (!esUuid(id)) return false;
  const [asado] = await sql`SELECT id FROM asados WHERE id = ${id}`;
  return Boolean(asado);
});

export const getParticipantes = cache(async (asadoId) => {
  await connection();
  if (!esUuid(asadoId)) return [];
  return sql`
    SELECT id, nombre FROM participantes
    WHERE asado_id = ${asadoId}
    ORDER BY nombre
  `;
});

// Parejas y grupos de la juntada: [{ id, nombre, integrantes }]
export const getGrupos = cache(async (asadoId) => {
  await connection();
  if (!esUuid(asadoId)) return [];
  return armarGrupos(await sql`
    SELECT nombre, grupo_id FROM participantes
    WHERE asado_id = ${asadoId} AND grupo_id IS NOT NULL
  `);
});

export const getItems = cache(async (asadoId) => {
  await connection();
  if (!esUuid(asadoId)) return [];
  return sql`
    SELECT * FROM items WHERE asado_id = ${asadoId} ORDER BY creado_en
  `;
});

// Gastos + total y cuánto le toca a cada uno
export const getGastos = cache(async (asadoId) => {
  await connection();
  if (!esUuid(asadoId)) {
    return { expenses: [], summary: { totalCost: 0, sharePerPerson: 0 } };
  }
  const [expenses, [{ count }]] = await Promise.all([
    sql`SELECT * FROM gastos WHERE asado_id = ${asadoId} ORDER BY creado_en`,
    sql`SELECT COUNT(*) FROM participantes WHERE asado_id = ${asadoId}`,
  ]);

  const totalCost = expenses.reduce((total, e) => total + Number(e.monto), 0);
  const sharePerPerson = count > 0 ? totalCost / Number(count) : 0;

  return { expenses, summary: { totalCost, sharePerPerson } };
});

export const getTransporte = cache(async (asadoId) => {
  await connection();
  if (!esUuid(asadoId)) return [];
  return sql`
    SELECT * FROM transporte WHERE asado_id = ${asadoId} ORDER BY creado_en
  `;
});
