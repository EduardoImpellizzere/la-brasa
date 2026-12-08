import sql from "@/lib/db";
import { ESTADOS_ITEM } from "@/lib/opciones";

export async function PATCH(request, context) {
  const { id, itemId } = await context.params;
  const { estado } = await request.json();

  if (!ESTADOS_ITEM.some((e) => e.value === estado)) {
    return Response.json({ error: "Estado inválido" }, { status: 400 });
  }

  try {
    const [item] = await sql`
    UPDATE items
    SET estado = ${estado}
    WHERE id = ${itemId} AND asado_id = ${id}
    RETURNING *
    `;

    if (!item) {
      return Response.json({ error: "Item no encontrado" }, { status: 404 });
    }

    return Response.json(item, { status: 200 });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
