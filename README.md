# La Brasa 🔥

App para organizar asados con amigos: quién va, quién lleva qué, cuánto
gastó cada uno y quién le debe a quién, cómo llega cada uno y cuánta
carne comprar.

## Qué se puede hacer

Sirve para cualquier juntada: al crearla se elige el tipo (asado, comida,
cumpleaños u otra). Lo de carne (kg en el resumen, calculadora y guía de
cortes) aparece solo en los asados; los tipos se definen en `lib/tipos.js`.

- **Mis asados**: los asados que organizás y los que te compartieron, y
  formulario para crear uno nuevo.
- **Resumen**: personas, gasto total, kg de carne, progreso de los items,
  ubicación (con link a Google Maps) y qué lleva cada participante.
- **Quién lleva qué**: items asignados a cada persona, con estado
  (pendiente, confirmado, comprado) que se cambia desde la lista.
- **Gastos**: lo que pagó cada uno y el cálculo de deudas con la menor
  cantidad de transferencias. Una pareja o grupo se salda como una sola parte.
- **Transporte**: quién maneja, con cuántos lugares, y quién necesita que
  lo lleven.
- **Editar y compartir**: link para invitar amigos, datos, participantes
  (agregar, renombrar, sacar), parejas y grupos que comparten gastos, y
  borrar el asado completo.
- **Calculadora** de kg por tipo de asado y **Guía de cortes**.

Todo se puede editar y borrar desde la fila correspondiente.

## Cuentas y permisos

- **Quien organiza** entra con su cuenta de Google. Cada asado que crea queda
  a su nombre.
- **Los amigos** no necesitan cuenta: entran con el link de *Editar y
  compartir* (`/invitacion/<token>`). El link queda guardado en una cookie de
  su navegador y desde ahí ven el asado en *Mis asados*.
- **Solo quien organiza** puede cambiar los datos y los participantes, borrar
  el asado y generar un link nuevo (el anterior deja de funcionar).
- **Los administradores** son las cuentas de Google cuyo email está en
  `ADMIN_EMAILS`: pueden hacer lo mismo que quien organiza en cualquier asado,
  con el link o directo por su dirección. En *Mis asados* siguen viendo solo
  los suyos y los que abrieron por link; con el botón *Todas las juntadas*
  abren una página, solo para ellos, con todas las de la app.
- **Cualquiera con el link** puede ver todo y cargar o editar items, gastos y
  transporte.

Los permisos se chequean en `lib/acceso.js` (`getAcceso` devuelve `"dueno"`,
también para los administradores, `"invitado"` o `null`) y cada ruta de la API
declara el nivel que pide en `ruta(handler, { acceso })`.

## Stack

- [Next.js 16](https://nextjs.org) (App Router) con React 19
- PostgreSQL (pensado para [Neon](https://neon.tech) / Vercel Postgres)
  con el cliente [`postgres`](https://github.com/porsager/postgres)
- [Better Auth](https://better-auth.com) para entrar con Google
- CSS Modules + componentes propios en `src/components/ui`
- Íconos de [lucide-react](https://lucide.dev)

## Cómo levantarlo

Requisitos: Node 20+ y pnpm.

1. Instalar dependencias:

   ```bash
   pnpm install
   ```

2. Copiar `.env.example` a `.env.local` y completarlo. `POSTGRES_URL` y
   `BETTER_AUTH_SECRET` son obligatorias; sin las de Google la app anda, pero
   nadie puede entrar para crear asados.

3. Para entrar con Google, crear las credenciales en
   [Google Cloud Console](https://console.cloud.google.com/apis/credentials):
   *Crear credenciales → ID de cliente de OAuth → Aplicación web*, con este URI
   de redireccionamiento autorizado:

   ```
   http://localhost:3000/api/auth/callback/google
   ```

   (en producción, el mismo camino con el dominio real). Pegar el ID y el
   secreto en `GOOGLE_CLIENT_ID` y `GOOGLE_CLIENT_SECRET`.

4. Opcional: definir administradores en `ADMIN_EMAILS`, separados por coma.
   Va solo en `.env.local` y en las variables de entorno del servidor, nunca en
   el repositorio:

   ```
   ADMIN_EMAILS=ana@example.com,beto@example.com
   ```

5. Crear las tablas (se puede correr varias veces, no pisa nada):

   ```bash
   pnpm migrate
   ```

6. Levantar el servidor de desarrollo y abrir http://localhost:3000:

   ```bash
   pnpm dev
   ```

## Scripts

| Comando | Qué hace |
| --- | --- |
| `pnpm dev` | Servidor de desarrollo |
| `pnpm build` / `pnpm start` | Build de producción y servidor |
| `pnpm lint` | ESLint |
| `pnpm migrate` | Crea las tablas de Better Auth y aplica `src/lib/schema.sql` |
| `pnpm limpiar` | Muestra textos con espacios de más y participantes repetidos en los datos cargados. Con `pnpm limpiar --aplicar` los corrige |
| `pnpm asignar-asados <email>` | Muestra los asados sin dueño (los de antes de las cuentas). Con `--aplicar` se los asigna a ese usuario, que tiene que haber entrado una vez con Google |

## Estructura

```
src/
  app/
    page.js                 Mis asados + crear asado
    todas-las-juntadas/     Lista completa, solo para administradores
    invitacion/[token]/     Link para compartir: guarda la invitación y
                            redirige al asado
    asado/[id]/             Páginas de un asado (resumen, items, gastos,
                            transporte, editar, calculadora, cortes)
    api/asados/...          API REST que usan los formularios
    api/auth/[...all]/      Rutas de Better Auth (login con Google)
  components/
    ui/                     Componentes visuales compartidos (Section,
                            Field, Input, Button, Row, Chip, Avatar...)
    EditableRow.js          Fila con editar/borrar en el lugar
  lib/
    data.js                 Lecturas de la base (páginas y API)
    auth.js                 Configuración de Better Auth
    acceso.js               Usuario actual, invitaciones y permisos
    validaciones.js         Reglas de los datos, para crear y editar
    grupos.js               Parejas y grupos que comparten gastos
    api.js                  Wrapper de rutas: ids, JSON, permisos y errores
    schema.sql              Tablas e índices
```

## Convenciones

- **Lecturas**: las páginas son Server Components y leen con las funciones de
  `lib/data.js`. No llaman a la API por HTTP.
- **Escrituras**: los formularios (Client Components) llaman a la API, que
  valida con `lib/validaciones.js` y después hace `router.refresh()`.
- **Estilos**: si algo se repite en más de una página va a `components/ui`.
  El `module.css` de cada página tiene solo su layout.
- **Participantes**: items, gastos y transporte guardan a la persona por
  nombre. Por eso renombrar a alguien actualiza esas tablas, y no se puede
  sacar a quien tiene gastos cargados.
- **Grupos**: son los participantes con el mismo `grupo_id`. Todo lo que cambia
  grupos o saca participantes empieza por `bloquearParticipantes` de
  `lib/grupos.js`, y un grupo que queda con una sola persona se deshace.
- **Montos**: siempre en euros, formateados con `formatearEuros` de
  `lib/moneda.js` (`1.234,50 €`).

## Equipo de agentes

Para trabajar con [Claude Code](https://code.claude.com/docs) hay tres
sub-agentes en `.claude/agents`, y la conversación principal los orquesta:

| Agente | Qué hace |
| --- | --- |
| `po` | Convierte el pedido en una especificación con criterios de aceptación, en `docs/casos-de-uso/` |
| `dev` | Implementa la especificación siguiendo las convenciones de arriba |
| `qa` | Prueba cada criterio en la app andando y aprueba o rechaza |

El recorrido completo se inicia con `/caso-de-uso <pedido>`. QA prueba en un
entorno descartable (`node .claude/qa/entorno.mjs subir`), con su propia base:
nunca usa la de `.env.local`.
