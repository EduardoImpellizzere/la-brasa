// Asigna a un usuario los asados que todavía no tienen dueño (los creados
// antes de que existiera el login). El usuario tiene que haber entrado al
// menos una vez con Google para existir en la base.
//
// Uso:  pnpm asignar-asados tu@email.com            → muestra qué asignaría
//       pnpm asignar-asados tu@email.com --aplicar  → los asigna
import sql from "./db.js";

const email = process.argv.find((a) => a.includes("@"));
const aplicar = process.argv.includes("--aplicar");

if (!email) {
  console.log("Uso: pnpm asignar-asados tu@email.com [--aplicar]");
  process.exit(1);
}

const [usuario] = await sql`
  SELECT id, name, email FROM "user" WHERE LOWER(email) = LOWER(${email})
`;
if (!usuario) {
  console.log(
    `No hay ningún usuario con ${email}. Entrá una vez con Google y volvé a correrlo.`,
  );
  await sql.end();
  process.exit(1);
}

const sinDueno = await sql`
  SELECT id, nombre FROM asados WHERE creado_por IS NULL ORDER BY creado_en
`;
console.log(`Usuario: ${usuario.name} <${usuario.email}>`);
console.log(`Asados sin dueño: ${sinDueno.length}`);
for (const a of sinDueno) console.log(`  - ${a.nombre}`);

if (aplicar && sinDueno.length > 0) {
  await sql`
    UPDATE asados SET creado_por = ${usuario.id} WHERE creado_por IS NULL
  `;
  console.log("\nListo, ahora son tuyos.");
} else if (sinDueno.length > 0) {
  console.log("\nSolo vista previa. Corré con --aplicar para asignarlos.");
}

await sql.end();
