import sql from "@/lib/db";
import { errorResponse, esMontoValido, serverError, texto } from "@/lib/api";

export async function PATCH(request, context) {
  const { id, gastoId } = await context.params;
  const body = await request.json();
  const cambios = {};

  if ("quien" in body) {
    cambios.quien = texto(body.quien);
    if (!cambios.quien) return errorResponse("Falta quién pagó", 400);
  }
  if ("descripcion" in body) {
    cambios.descripcion = texto(body.descripcion);
  }
  if ("monto" in body) {
    if (!esMontoValido(body.monto)) {
      return errorResponse("Monto inválido", 400);
    }
    cambios.monto = body.monto;
  }
  if (Object.keys(cambios).length === 0) {
    return errorResponse("No hay nada para actualizar", 400);
  }

  try {
    const [gasto] = await sql`
    UPDATE gastos
    SET ${sql(cambios)}
    WHERE id = ${gastoId} AND asado_id = ${id}
    RETURNING *
    `;

    if (!gasto) return errorResponse("Gasto no encontrado", 404);
    return Response.json(gasto, { status: 200 });
  } catch (error) {
    return serverError(error);
  }
}

export async function DELETE(_, context) {
  const { id, gastoId } = await context.params;

  try {
    const [gasto] = await sql`
    DELETE FROM gastos
    WHERE id = ${gastoId} AND asado_id = ${id}
    RETURNING id
    `;

    if (!gasto) return errorResponse("Gasto no encontrado", 404);
    return new Response(null, { status: 204 });
  } catch (error) {
    return serverError(error);
  }
}
