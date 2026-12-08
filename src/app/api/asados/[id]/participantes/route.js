import sql from "@/lib/db";
import { errorResponse, existeAsado, ruta } from "@/lib/api";
import { validarNombrePersona } from "@/lib/validaciones";

export const GET = ruta(async ({ params: { id } }) => {
  const participantes = await sql`
    SELECT id, nombre FROM participantes
    WHERE asado_id = ${id}
    ORDER BY nombre
  `;
  return Response.json(participantes, { status: 200 });
});

export const POST = ruta(async ({ params: { id }, body }) => {
  const { valor: nombre, error } = validarNombrePersona(body.nombre);
  if (error) return errorResponse(error, 400);
  if (!(await existeAsado(sql, id))) {
    return errorResponse("Asado no encontrado", 404);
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
});
