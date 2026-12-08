import sql from "@/lib/db";
import { ESTADOS_ITEM } from "@/lib/opciones";
import { errorResponse, serverError, texto } from "@/lib/api";

export async function PATCH(request, context) {
  const { id, itemId } = await context.params;
  const body = await request.json();
  const cambios = {};

  if ("nombre" in body) {
    cambios.nombre = texto(body.nombre);
    if (!cambios.nombre) return errorResponse("Falta el nombre", 400);
  }
  if ("quien" in body) {
    cambios.quien = texto(body.quien) || null;
  }
  if ("estado" in body) {
    if (!ESTADOS_ITEM.some((e) => e.value === body.estado)) {
      return errorResponse("Estado inválido", 400);
    }
    cambios.estado = body.estado;
  }
  if (Object.keys(cambios).length === 0) {
    return errorResponse("No hay nada para actualizar", 400);
  }

  try {
    const [item] = await sql`
    UPDATE items
    SET ${sql(cambios)}
    WHERE id = ${itemId} AND asado_id = ${id}
    RETURNING *
    `;

    if (!item) return errorResponse("Item no encontrado", 404);
    return Response.json(item, { status: 200 });
  } catch (error) {
    return serverError(error);
  }
}

export async function DELETE(_, context) {
  const { id, itemId } = await context.params;

  try {
    const [item] = await sql`
    DELETE FROM items
    WHERE id = ${itemId} AND asado_id = ${id}
    RETURNING id
    `;

    if (!item) return errorResponse("Item no encontrado", 404);
    return new Response(null, { status: 204 });
  } catch (error) {
    return serverError(error);
  }
}
