// Limpieza de datos cargados antes de las validaciones:
// - espacios de más en los textos
// - participantes repetidos dentro de un mismo asado (sin importar mayúsculas)
//
// Uso:  pnpm limpiar            → solo muestra qué cambiaría
//       pnpm limpiar --aplicar  → aplica los cambios
import sql from "./db.js";

const aplicar = process.argv.includes("--aplicar");

const COLUMNAS = {
  asados: ["nombre", "lugar", "lugar_detalle", "direccion"],
  participantes: ["nombre"],
  items: ["nombre", "quien"],
  gastos: ["quien", "descripcion"],
  transporte: ["nombre"],
};

await sql.begin(async (tx) => {
  console.log("== Textos con espacios de más");
  for (const [tabla, columnas] of Object.entries(COLUMNAS)) {
    for (const col of columnas) {
      const filas = await tx.unsafe(
        `SELECT id, ${col} AS antes, regexp_replace(btrim(${col}), '[[:space:]]+', ' ', 'g') AS despues
         FROM ${tabla}
         WHERE ${col} IS NOT NULL AND ${col} <> regexp_replace(btrim(${col}), '[[:space:]]+', ' ', 'g')`,
      );
      for (const f of filas) {
        console.log(
          `  ${tabla}.${col}: ${JSON.stringify(f.antes)} → ${JSON.stringify(f.despues)}`,
        );
      }
      if (aplicar && filas.length > 0) {
        await tx.unsafe(
          `UPDATE ${tabla} SET ${col} = regexp_replace(btrim(${col}), '[[:space:]]+', ' ', 'g')
           WHERE ${col} IS NOT NULL AND ${col} <> regexp_replace(btrim(${col}), '[[:space:]]+', ' ', 'g')`,
        );
      }
    }
  }

  console.log("== Participantes repetidos");
  const grupos = await tx`
    SELECT p.asado_id, a.nombre AS asado, LOWER(btrim(p.nombre)) AS clave,
      ARRAY_AGG(p.id ORDER BY p.id) AS ids,
      ARRAY_AGG(btrim(p.nombre) ORDER BY p.id) AS nombres
    FROM participantes p JOIN asados a ON a.id = p.asado_id
    GROUP BY p.asado_id, a.nombre, LOWER(btrim(p.nombre))
    HAVING COUNT(*) > 1
  `;
  const repetidos = [];
  for (const g of grupos) {
    const [, ...sobran] = g.ids;
    const queda = g.nombres[0];
    repetidos.push(...sobran);
    console.log(`  ${g.asado}: ${g.nombres.join(", ")} → queda "${queda}"`);

    if (aplicar) {
      await tx`DELETE FROM participantes WHERE id IN ${tx(sobran)}`;
      // Si diferían en mayúsculas, las referencias pasan al nombre que queda
      for (const otro of new Set(g.nombres.filter((n) => n !== queda))) {
        await tx`UPDATE items SET quien = ${queda} WHERE asado_id = ${g.asado_id} AND quien = ${otro}`;
        await tx`UPDATE gastos SET quien = ${queda} WHERE asado_id = ${g.asado_id} AND quien = ${otro}`;
        await tx`UPDATE transporte SET nombre = ${queda} WHERE asado_id = ${g.asado_id} AND nombre = ${otro}`;
      }
    }
  }

  // Sin los repetidos, a un grupo le puede quedar una sola persona
  console.log("== Grupos de una sola persona");
  const solas = await tx`
    SELECT MIN(btrim(p.nombre)) AS nombre, a.nombre AS asado, p.grupo_id
    FROM participantes p JOIN asados a ON a.id = p.asado_id
    WHERE p.grupo_id IS NOT NULL AND p.id <> ALL(${repetidos}::uuid[])
    GROUP BY p.asado_id, a.nombre, p.grupo_id
    HAVING COUNT(*) = 1
  `;
  for (const s of solas) {
    console.log(`  ${s.asado}: "${s.nombre}" queda sin grupo`);
    if (aplicar) {
      await tx`UPDATE participantes SET grupo_id = NULL WHERE grupo_id = ${s.grupo_id}`;
    }
  }

  console.log(
    aplicar
      ? "\nCambios aplicados."
      : "\nSolo vista previa. Corré con --aplicar para guardar.",
  );
});

await sql.end();
