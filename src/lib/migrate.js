import { readFileSync } from "fs";
import { getMigrations } from "better-auth/db/migration";
import postgres from "postgres";
import { auth } from "./auth.js";

// 1) Tablas de Better Auth (user, session, account, verification)
const { toBeCreated, toBeAdded, runMigrations } = await getMigrations(
  auth.options,
);
if (toBeCreated.length || toBeAdded.length) {
  console.log(
    "Better Auth:",
    [...toBeCreated, ...toBeAdded].map((t) => t.table).join(", "),
  );
  await runMigrations();
}

// 2) Tablas de la app. Sin los avisos de Postgres: el schema usa
// IF NOT EXISTS y cada corrida avisaría "ya existe" por cada tabla.
const sql = postgres(process.env.POSTGRES_URL, {
  ssl: "require",
  onnotice: () => {},
});
await sql.unsafe(readFileSync("src/lib/schema.sql", "utf8"));
console.log("Tablas al día");

await sql.end();
await auth.options.database.end();
