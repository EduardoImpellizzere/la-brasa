import sql from "@/lib/db";
import { errorResponse, ruta } from "@/lib/api";
import { existeAsado, getParticipantes } from "@/lib/data";
import { validarNombrePersona } from "@/lib/validaciones";

export const GET = ruta(async ({ params: { id } }) => {
  return Response.json(await getParticipantes(id), { status: 200 });
});

export const POST = ruta(
  async ({ params: { id }, body }) => {
    const { valor: nombre, error } = validarNombrePersona(body.nombre);
    if (error) return errorResponse(error, 400);
    if (!(await existeAsado(id))) {
      return errorResponse("Juntada no encontrada", 404);
    }

    const [repetido] = await sql`
    SELECT id FROM participantes
    WHERE asado_id = ${id} AND LOWER(nombre) = LOWER(${nombre})
  `;
    if (repetido) return errorResponse(`${nombre} ya está en la lista`, 409);

    const [participante] = await sql`
    INSERT INTO participantes (asado_id, nombre)
    VALUES (${id}, ${nombre})
    RETURNING id, nombre
  `;
    return Response.json(participante, { status: 201 });
  },
  { acceso: "dueno" },
);
