// Entorno descartable para probar la app sin tocar la base real: un Postgres
// propio, las tablas creadas, dos organizadores con sesión iniciada y la app
// compilada y corriendo en http://localhost:3100.
//
//   node .claude/qa/entorno.mjs subir    compila, levanta todo e imprime los datos
//   node .claude/qa/entorno.mjs bajar    apaga todo y borra la base
//
// Anda en Windows, Linux y macOS. Necesita `pnpm install` hecho y openssl (en
// Windows viene con Git). La primera vez baja Postgres y playwright-core a una
// carpeta temporal, fuera del repo.
import { spawn, spawnSync } from "node:child_process";
import { createHmac, randomBytes, randomUUID } from "node:crypto";
import fs from "node:fs";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const SCRIPT = fileURLToPath(import.meta.url);
const REPO = path.resolve(path.dirname(SCRIPT), "../..");
// En Linux siempre /tmp: el usuario postgres tiene que poder entrar
const TMP = process.platform === "linux" ? "/tmp" : os.tmpdir();
const HERRAMIENTAS = path.join(TMP, "la-brasa-qa-herramientas");
const DIR = path.join(TMP, "la-brasa-qa");
const LOG = path.join(DIR, "entorno.log");
const LISTO = path.join(DIR, "listo.txt");
const PARAR = path.join(DIR, "parar");
const VIVO = path.join(DIR, "vivo");

const PAQUETES = ["embedded-postgres@17.11.0-beta.19", "playwright-core@1"];
const PUERTO_BASE = 55432;
const PUERTO_APP = 3100;
const URL_APP = `http://localhost:${PUERTO_APP}`;
const URL_BASE = `postgres://qa:qa@127.0.0.1:${PUERTO_BASE}/postgres`;
const MAX_HORAS = 3;

const WINDOWS = process.platform === "win32";
const esperar = (ms) => new Promise((listo) => setTimeout(listo, ms));

// Next no pisa con .env.local las variables que ya están definidas, así que la
// base real no se usa aunque ese archivo exista
const ENTORNO = {
  ...process.env,
  POSTGRES_URL: URL_BASE,
  BETTER_AUTH_SECRET: "secreto-de-prueba-que-solo-usa-el-entorno-de-qa",
  BETTER_AUTH_URL: URL_APP,
  GOOGLE_CLIENT_ID: "",
  GOOGLE_CLIENT_SECRET: "",
  NEXT_TELEMETRY_DISABLED: "1",
};

function correr(comando, args, opciones = {}) {
  const r = spawnSync(comando, args, {
    cwd: REPO,
    env: ENTORNO,
    encoding: "utf8",
    ...opciones,
  });
  if (r.status !== 0) {
    const detalle = r.error?.message ?? `${r.stdout}\n${r.stderr}`;
    throw new Error(`Falló ${comando} ${args.join(" ")}\n${detalle}`);
  }
  return r.stdout;
}

function instalarHerramientas() {
  const lista = path.join(HERRAMIENTAS, "instalado.txt");
  const version = PAQUETES.join(" ");
  if (fs.existsSync(lista) && fs.readFileSync(lista, "utf8") === version) {
    return;
  }
  fs.mkdirSync(HERRAMIENTAS, { recursive: true });
  fs.writeFileSync(path.join(HERRAMIENTAS, "package.json"), "{}");
  // shell: en Windows npm es un .cmd
  correr("npm", ["install", "--no-audit", "--no-fund", ...PAQUETES], {
    cwd: HERRAMIENTAS,
    shell: WINDOWS,
  });
  fs.writeFileSync(lista, version);
}

// La app exige SSL para conectarse a la base: alcanza uno autofirmado
function crearCertificado(carpeta) {
  const deGit = "C:\\Program Files\\Git\\usr\\bin\\openssl.exe";
  const openssl = WINDOWS && fs.existsSync(deGit) ? deGit : "openssl";
  const key = path.join(carpeta, "server.key");
  const crt = path.join(carpeta, "server.crt");
  correr(openssl, [
    ...["req", "-x509", "-newkey", "rsa:2048", "-nodes", "-days", "30"],
    ...["-subj", "/CN=localhost", "-keyout", key, "-out", crt],
  ]);
  fs.chmodSync(key, 0o600);
  const { uid, gid } = fs.statSync(carpeta);
  if (!WINDOWS) for (const f of [key, crt]) fs.chownSync(f, uid, gid);
}

// El login con Google no se puede hacer en una prueba: se crean los usuarios
// con su sesión y se firma la cookie igual que Better Auth
async function crearSesiones() {
  const postgres = createRequire(path.join(REPO, "package.json"))("postgres");
  const sql = postgres(URL_BASE, { ssl: "require" });
  const cookies = {};
  for (const nombre of ["organizador", "otro"]) {
    const id = randomUUID();
    const token = randomBytes(24).toString("hex");
    await sql`
      INSERT INTO "user" ("id", "name", "email", "emailVerified", "createdAt", "updatedAt")
      VALUES (${id}, ${nombre}, ${`${nombre}@example.com`}, true, now(), now())
    `;
    await sql`
      INSERT INTO "session" ("id", "token", "userId", "expiresAt", "createdAt", "updatedAt")
      VALUES (${randomUUID()}, ${token}, ${id}, now() + interval '7 days', now(), now())
    `;
    const firma = createHmac("sha256", ENTORNO.BETTER_AUTH_SECRET)
      .update(token)
      .digest("base64");
    cookies[nombre] = encodeURIComponent(`${token}.${firma}`);
  }
  await sql.end();
  return cookies;
}

async function responde() {
  try {
    return (await fetch(URL_APP)).ok;
  } catch {
    return false;
  }
}

// Proceso de fondo: es dueño de la base y de la app hasta que aparece PARAR
async function servir() {
  const entrada = createRequire(
    path.join(HERRAMIENTAS, "package.json"),
  ).resolve("embedded-postgres");
  const { default: EmbeddedPostgres } = await import(pathToFileURL(entrada));
  const datos = path.join(DIR, "datos");
  const base = new EmbeddedPostgres({
    databaseDir: datos,
    port: PUERTO_BASE,
    user: "qa",
    password: "qa",
    persistent: false,
    createPostgresUser: !WINDOWS && process.getuid() === 0,
    initdbFlags: ["--encoding=UTF8", "--locale=C"],
    postgresFlags: ["-c", "ssl=on", "-c", "listen_addresses=127.0.0.1"],
  });
  let app;
  try {
    await base.initialise();
    crearCertificado(datos);
    await base.start();
    correr(process.execPath, ["src/lib/migrate.js"]);

    const next = path.join(REPO, "node_modules/next/dist/bin/next");
    app = spawn(process.execPath, [next, "start", "-p", `${PUERTO_APP}`], {
      cwd: REPO,
      env: ENTORNO,
      stdio: "inherit",
      windowsHide: true,
    });
    let murio = false;
    app.on("exit", () => (murio = true));
    for (let i = 0; i < 60 && !murio && !(await responde()); i++) {
      await esperar(500);
    }
    if (murio || !(await responde())) throw new Error("La app no arrancó");

    const { organizador, otro } = await crearSesiones();
    fs.writeFileSync(
      LISTO,
      [
        `App:                  ${URL_APP}`,
        `Base (exige SSL):     ${URL_BASE}`,
        `Log de la app:        ${LOG}`,
        `playwright-core en:   ${HERRAMIENTAS}`,
        `Cookie "organizador": better-auth.session_token=${organizador}`,
        `Cookie "otro":        better-auth.session_token=${otro}`,
      ].join("\n"),
    );

    const fin = Date.now() + MAX_HORAS * 60 * 60 * 1000;
    while (!fs.existsSync(PARAR) && !murio && Date.now() < fin) {
      await esperar(300);
    }
  } finally {
    if (app?.pid && WINDOWS) {
      spawnSync("taskkill", ["/pid", `${app.pid}`, "/f", "/t"]);
    } else {
      app?.kill();
    }
    await base.stop();
    fs.rmSync(VIVO, { force: true });
  }
}

async function bajar() {
  if (fs.existsSync(VIVO)) {
    fs.writeFileSync(PARAR, "");
    for (let i = 0; i < 50 && fs.existsSync(VIVO); i++) await esperar(300);
  }
  // En Windows los archivos tardan un momento en soltarse
  fs.rmSync(DIR, {
    recursive: true,
    force: true,
    maxRetries: 10,
    retryDelay: 300,
  });
}

async function subir() {
  await bajar();
  if (await responde()) {
    throw new Error(`El puerto ${PUERTO_APP} ya lo usa otro programa`);
  }
  instalarHerramientas();
  console.log("Compilando la app...");
  correr(process.execPath, ["node_modules/next/dist/bin/next", "build"]);

  fs.mkdirSync(DIR, { recursive: true });
  fs.writeFileSync(VIVO, "");
  const log = fs.openSync(LOG, "a");
  spawn(process.execPath, [SCRIPT, "servir"], {
    cwd: REPO,
    detached: true,
    stdio: ["ignore", log, log],
    windowsHide: true,
  }).unref();

  for (let i = 0; i < 300 && fs.existsSync(VIVO); i++) {
    if (fs.existsSync(LISTO)) {
      console.log(fs.readFileSync(LISTO, "utf8"));
      return;
    }
    await esperar(300);
  }
  throw new Error(`No se pudo levantar. Log:\n${fs.readFileSync(LOG, "utf8")}`);
}

const acciones = { subir, bajar, servir };
const accion = acciones[process.argv[2]];
if (!accion) {
  console.error("Uso: node .claude/qa/entorno.mjs subir|bajar");
  process.exit(2);
}
try {
  await accion();
  process.exit(0);
} catch (error) {
  console.error(error?.message ?? error);
  process.exit(1);
}
