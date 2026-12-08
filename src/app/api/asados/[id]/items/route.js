import sql from "@/lib/db";
import { errorResponse, existeAsado, ruta } from "@/lib/api";
import { validarItem } from "@/lib/validaciones";

export const POST = ruta(async ({ params: { id }, body }) => {
  const { datos, error } = validarItem(body);
  if (error) return errorResponse(error, 400);
  if (!(await existeAsado(sql, id))) {
    return errorResponse("Asado no encontrado", 404);
  }

  const [item] = await sql`
    INSERT INTO items ${sql({ ...datos, asado_id: id })} RETURNING *
  `;
  return Response.json(item, { status: 201 });
});

export const GET = ruta(async ({ params: { id } }) => {
  const items = await sql`
    SELECT * FROM items WHERE asado_id = ${id} ORDER BY creado_en
  `;
  return Response.json(items, { status: 200 });
});
