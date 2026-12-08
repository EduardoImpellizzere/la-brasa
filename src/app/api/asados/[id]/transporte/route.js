import sql from "@/lib/db";
import { errorResponse, ruta } from "@/lib/api";
import { existeAsado, getTransporte } from "@/lib/data";
import { validarTransporte } from "@/lib/validaciones";

export const POST = ruta(async ({ params: { id }, body }) => {
  const { datos, error } = validarTransporte(body);
  if (error) return errorResponse(error, 400);
  if (!(await existeAsado(id))) {
    return errorResponse("Juntada no encontrada", 404);
  }

  const [transporte] = await sql`
    INSERT INTO transporte ${sql({ ...datos, asado_id: id })} RETURNING *
  `;
  return Response.json(transporte, { status: 201 });
});

export const GET = ruta(async ({ params: { id } }) => {
  return Response.json(await getTransporte(id), { status: 200 });
});
