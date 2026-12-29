import sql from "@/lib/db";
import { errorResponse, ruta } from "@/lib/api";
import { existeAsado, getGastos } from "@/lib/data";
import { validarGasto } from "@/lib/validaciones";
import { buscarPagador } from "./pagador";

export const POST = ruta(async ({ params: { id }, body }) => {
  const { datos, error } = validarGasto(body);
  if (error) return errorResponse(error, 400);
  if (!(await existeAsado(id))) {
    return errorResponse("Juntada no encontrada", 404);
  }

  return sql.begin(async (tx) => {
    const { nombre, respuesta } = await buscarPagador(tx, id, datos.quien);
    if (respuesta) return respuesta;

    const [gasto] = await tx`
      INSERT INTO gastos ${tx({ ...datos, quien: nombre, asado_id: id })}
      RETURNING *
    `;
    return Response.json(gasto, { status: 201 });
  });
});

export const GET = ruta(async ({ params: { id } }) => {
  return Response.json(await getGastos(id), { status: 200 });
});
