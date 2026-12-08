// Configuración de Better Auth: login con Google y usuarios/sesiones en
// la misma base Postgres (tablas "user", "session", "account", "verification").
import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { Pool } from "pg";

// pg avisa que sslmode=require va a cambiar de significado; como el SSL se
// configura abajo a mano, se saca de la URL para evitar el aviso.
function urlSinSslmode(url = "") {
  try {
    const u = new URL(url);
    u.searchParams.delete("sslmode");
    return u.toString();
  } catch {
    return url;
  }
}

const googleConfigurado = Boolean(
  process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET,
);

export const auth = betterAuth({
  database: new Pool({
    connectionString: urlSinSslmode(process.env.POSTGRES_URL),
    ssl: { rejectUnauthorized: false },
  }),
  socialProviders: googleConfigurado
    ? {
        google: {
          clientId: process.env.GOOGLE_CLIENT_ID,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        },
      }
    : {},
  // nextCookies tiene que ir último: deja setear cookies desde el servidor
  plugins: [nextCookies()],
});

export { googleConfigurado };
