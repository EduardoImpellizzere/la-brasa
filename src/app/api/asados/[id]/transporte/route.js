import sql from "@/lib/db";
import { errorResponse, existeAsado, ruta } from "@/lib/api";
import { validarTransporte } from "@/lib/validaciones";

export const POST = ruta(async ({ params: { id }, body }) => {
  const { datos, error } = validarTransporte(body);
  if (error) return errorResponse(error, 400);
  if (!(await existeAsado(sql, id))) {
    return errorResponse("Asado no encontrado", 404);
  }

  const [transporte] = await sql`
    INSERT INTO transporte ${sql({ ...datos, asado_id: id })} RETURNING *
  `;
  return Response.json(transporte, { status: 201 });
});

export const GET = ruta(async ({ params: { id } }) => {
  const transportes = await sql`
    SELECT * FROM transporte WHERE asado_id = ${id} ORDER BY creado_en
  `;
  return Response.json(transportes, { status: 200 });
});
