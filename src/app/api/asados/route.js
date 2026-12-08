import sql from "@/lib/db";
import { errorResponse, ruta } from "@/lib/api";
import { getAsados } from "@/lib/data";
import { limpiarParticipantes, validarAsado } from "@/lib/validaciones";

// Crear un asado requiere estar logueado: quien lo crea queda como dueño
export const POST = ruta(
  async ({ body, usuario }) => {
    const { datos, error } = validarAsado(body);
    if (error) return errorResponse(error, 400);
    const participantes = limpiarParticipantes(body.participantes);

    const asado = await sql.begin(async (tx) => {
      const [nuevo] = await tx`
        INSERT INTO asados ${tx({ ...datos, creado_por: usuario.id })}
        RETURNING *
      `;
      if (participantes.length > 0) {
        await tx`
          INSERT INTO participantes ${tx(
            participantes.map((nombre) => ({ asado_id: nuevo.id, nombre })),
          )}
        `;
      }
      return nuevo;
    });

    return Response.json(asado, { status: 201 });
  },
  { acceso: "usuario" },
);

// Los asados propios y los compartidos por link
export const GET = ruta(
  async () => Response.json(await getAsados(), { status: 200 }),
  { acceso: "publico" },
);
