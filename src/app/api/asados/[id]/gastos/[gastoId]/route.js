import sql from "@/lib/db";
import { errorResponse, ruta } from "@/lib/api";
import { validarGasto } from "@/lib/validaciones";

export const PATCH = ruta(async ({ params: { id, gastoId }, body }) => {
  const { datos, error } = validarGasto(body, true);
  if (error) return errorResponse(error, 400);

  const [gasto] = await sql`
    UPDATE gastos SET ${sql(datos)}
    WHERE id = ${gastoId} AND asado_id = ${id}
    RETURNING *
  `;
  if (!gasto) return errorResponse("Gasto no encontrado", 404);
  return Response.json(gasto, { status: 200 });
});

export const DELETE = ruta(async ({ params: { id, gastoId } }) => {
  const [gasto] = await sql`
    DELETE FROM gastos WHERE id = ${gastoId} AND asado_id = ${id} RETURNING id
  `;
  if (!gasto) return errorResponse("Gasto no encontrado", 404);
  return new Response(null, { status: 204 });
});
