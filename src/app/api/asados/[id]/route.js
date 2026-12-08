import sql from "@/lib/db";
import { ESTADOS_ASADO } from "@/lib/opciones";
import { errorResponse, serverError, texto } from "@/lib/api";

export async function GET(_, context) {
  const { id } = await context.params;

  try {
    const [asado] = await sql`SELECT * FROM asados WHERE id = ${id}`;
    const participantes =
      await sql`SELECT nombre FROM participantes WHERE asado_id = ${id} ORDER BY nombre`;

    return Response.json(
      { ...asado, participantes: participantes.map((p) => p.nombre) },
      { status: 200 },
    );
  } catch (error) {
    return serverError(error);
  }
}

export async function PATCH(request, context) {
  const { id } = await context.params;
  const body = await request.json();

  const nombre = texto(body.nombre);
  if (!nombre) return errorResponse("Falta la ocasión", 400);
  if (!ESTADOS_ASADO.some((e) => e.value === body.estado)) {
    return errorResponse("Estado inválido", 400);
  }

  try {
    const [asado] = await sql`
    UPDATE asados
    SET nombre = ${nombre}, fecha = ${texto(body.fecha)},
        hora = ${texto(body.hora)}, lugar = ${texto(body.lugar)},
        estado = ${body.estado}
    WHERE id = ${id}
    RETURNING *
    `;

    if (!asado) return errorResponse("Asado no encontrado", 404);
    return Response.json(asado, { status: 200 });
  } catch (error) {
    return serverError(error);
  }
}

export async function DELETE(_, context) {
  const { id } = await context.params;

  try {
    const borrado = await sql.begin(async (tx) => {
      await tx`DELETE FROM items WHERE asado_id = ${id}`;
      await tx`DELETE FROM gastos WHERE asado_id = ${id}`;
      await tx`DELETE FROM transporte WHERE asado_id = ${id}`;
      await tx`DELETE FROM participantes WHERE asado_id = ${id}`;
      const [asado] = await tx`DELETE FROM asados WHERE id = ${id} RETURNING id`;
      return asado;
    });

    if (!borrado) return errorResponse("Asado no encontrado", 404);
    return new Response(null, { status: 204 });
  } catch (error) {
    return serverError(error);
  }
}
