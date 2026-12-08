import postgres from "postgres";

// La URL apunta al pooler de Neon (pgbouncer): ahí las consultas preparadas
// sobreviven entre conexiones y, después de una migración que cambia columnas,
// fallan con "cached plan must not change result type". Sin prepararlas, no pasa.
const sql = postgres(process.env.POSTGRES_URL, { ssl: "require", prepare: false });

export default sql;
