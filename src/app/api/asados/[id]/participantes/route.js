import sql from "@/lib/db";
import { errorResponse, serverError, texto } from "@/lib/api";

export async function GET(_, context) {
  const { id } = await context.params;

  try {
    const participantes = await sql`
    SELECT id, nombre FROM participantes
    WHERE asado_id = ${id}
    ORDER BY nombre
    `;
    return Response.json(participantes, { status: 200 });
  } catch (error) {
    return serverError(error);
  }
}

export async function POST(request, context) {
  const { id } = await context.params;
  const nombre = texto((await request.json()).nombre);

  if (!nombre) return errorResponse("Falta el nombre", 400);

  try {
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
  } catch (error) {
    return serverError(error);
  }
}
