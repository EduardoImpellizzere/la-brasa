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
import { esUuid } from "./api";

export const getAsados = cache(async () => {
  await connection();
  return sql`
    SELECT a.*,
      (SELECT COUNT(*) FROM participantes p WHERE p.asado_id = a.id)::int
        AS total_participantes
    FROM asados a
    ORDER BY a.creado_en DESC
  `;
});

// El asado con la lista de nombres de participantes, o null si no existe
export const getAsado = cache(async (id) => {
  await connection();
  if (!esUuid(id)) return null;

  const [asado] = await sql`SELECT * FROM asados WHERE id = ${id}`;
  if (!asado) return null;

  const participantes = await sql`
    SELECT nombre FROM participantes WHERE asado_id = ${id} ORDER BY nombre
  `;
  return { ...asado, participantes: participantes.map((p) => p.nombre) };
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
