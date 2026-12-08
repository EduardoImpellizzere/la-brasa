# La Brasa 🔥

App para organizar asados con amigos: quién va, quién lleva qué, cuánto
gastó cada uno y quién le debe a quién, cómo llega cada uno y cuánta
carne comprar.

## Qué se puede hacer

- **Mis asados**: lista de próximos y pasados, y formulario para crear uno nuevo.
- **Resumen**: personas, gasto total, kg de carne, progreso de los items,
  ubicación (con link a Google Maps) y qué lleva cada participante.
- **Quién lleva qué**: items asignados a cada persona, con estado
  (pendiente, confirmado, comprado) que se cambia desde la lista.
- **Gastos**: lo que pagó cada uno y el cálculo de deudas con la menor
  cantidad de transferencias.
- **Transporte**: quién maneja, con cuántos lugares, y quién necesita que
  lo lleven.
- **Editar asado**: datos, participantes (agregar, renombrar, sacar) y
  borrar el asado completo.
- **Calculadora** de kg por tipo de asado y **Guía de cortes**.

Todo se puede editar y borrar desde la fila correspondiente.

## Stack

- [Next.js 16](https://nextjs.org) (App Router) con React 19
- PostgreSQL (pensado para [Neon](https://neon.tech) / Vercel Postgres)
  con el cliente [`postgres`](https://github.com/porsager/postgres)
- CSS Modules + componentes propios en `src/components/ui`
- Íconos de [lucide-react](https://lucide.dev)

## Cómo levantarlo

Requisitos: Node 20+ y pnpm.

1. Instalar dependencias:

   ```bash
   pnpm install
   ```

2. Crear `.env.local` con la conexión a la base (con SSL):

   ```bash
   POSTGRES_URL=postgres://usuario:password@host/base?sslmode=require
   ```

3. Crear las tablas (se puede correr varias veces, no pisa nada):

   ```bash
   pnpm migrate
   ```

4. Levantar el servidor de desarrollo y abrir http://localhost:3000:

   ```bash
   pnpm dev
   ```

## Scripts

| Comando | Qué hace |
| --- | --- |
| `pnpm dev` | Servidor de desarrollo |
| `pnpm build` / `pnpm start` | Build de producción y servidor |
| `pnpm lint` | ESLint |
| `pnpm migrate` | Aplica `src/lib/schema.sql` a la base |
| `pnpm limpiar` | Muestra textos con espacios de más y participantes repetidos en los datos cargados. Con `pnpm limpiar --aplicar` los corrige |

## Estructura

```
src/
  app/
    page.js                 Mis asados + crear asado
    asado/[id]/             Páginas de un asado (resumen, items, gastos,
                            transporte, editar, calculadora, cortes)
    api/asados/...          API REST que usan los formularios
  components/
    ui/                     Componentes visuales compartidos (Section,
                            Field, Input, Button, Row, Chip, Avatar...)
    EditableRow.js          Fila con editar/borrar en el lugar
  lib/
    data.js                 Lecturas de la base (páginas y API)
    validaciones.js         Reglas de los datos, para crear y editar
    api.js                  Wrapper de rutas: ids, JSON y errores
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
- **Montos**: siempre en euros, formateados con `formatearEuros` de
  `lib/moneda.js` (`1.234,50 €`).
