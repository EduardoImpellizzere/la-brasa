import sql from "@/lib/db";
import { errorResponse, ruta } from "@/lib/api";
import { existeAsado, getGastos } from "@/lib/data";
import { validarGasto } from "@/lib/validaciones";

export const POST = ruta(async ({ params: { id }, body }) => {
  const { datos, error } = validarGasto(body);
  if (error) return errorResponse(error, 400);
  if (!(await existeAsado(id))) {
    return errorResponse("Juntada no encontrada", 404);
  }

  const [gasto] = await sql`
    INSERT INTO gastos ${sql({ ...datos, asado_id: id })} RETURNING *
  `;
  return Response.json(gasto, { status: 201 });
});

export const GET = ruta(async ({ params: { id } }) => {
  return Response.json(await getGastos(id), { status: 200 });
});
