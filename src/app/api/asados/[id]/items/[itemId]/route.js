import sql from "@/lib/db";
import { errorResponse, ruta } from "@/lib/api";
import { validarItem } from "@/lib/validaciones";

export const PATCH = ruta(async ({ params: { id, itemId }, body }) => {
  const { datos, error } = validarItem(body, true);
  if (error) return errorResponse(error, 400);

  const [item] = await sql`
    UPDATE items SET ${sql(datos)}
    WHERE id = ${itemId} AND asado_id = ${id}
    RETURNING *
  `;
  if (!item) return errorResponse("Item no encontrado", 404);
  return Response.json(item, { status: 200 });
});

export const DELETE = ruta(async ({ params: { id, itemId } }) => {
  const [item] = await sql`
    DELETE FROM items WHERE id = ${itemId} AND asado_id = ${id} RETURNING id
  `;
  if (!item) return errorResponse("Item no encontrado", 404);
  return new Response(null, { status: 204 });
});
