import sql from "@/lib/db";
import { errorResponse, ruta } from "@/lib/api";
import { existeAsado, getItems } from "@/lib/data";
import { validarItem } from "@/lib/validaciones";

export const POST = ruta(async ({ params: { id }, body }) => {
  const { datos, error } = validarItem(body);
  if (error) return errorResponse(error, 400);
  if (!(await existeAsado(id))) {
    return errorResponse("Juntada no encontrada", 404);
  }

  const [item] = await sql`
    INSERT INTO items ${sql({ ...datos, asado_id: id })} RETURNING *
  `;
  return Response.json(item, { status: 201 });
});

export const GET = ruta(async ({ params: { id } }) => {
  return Response.json(await getItems(id), { status: 200 });
});
