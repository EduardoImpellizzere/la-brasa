import sql from "@/lib/db";
import { errorResponse, ruta } from "@/lib/api";
import { getAsado } from "@/lib/data";
import { validarAsado } from "@/lib/validaciones";

export const GET = ruta(async ({ params: { id } }) => {
  const asado = await getAsado(id);
  if (!asado) return errorResponse("Juntada no encontrada", 404);
  return Response.json(asado, { status: 200 });
});

export const PATCH = ruta(
  async ({ params: { id }, body }) => {
    const { datos, error } = validarAsado(body, true);
    if (error) return errorResponse(error, 400);

    const [asado] = await sql`
      UPDATE asados SET ${sql(datos)} WHERE id = ${id} RETURNING *
    `;
    if (!asado) return errorResponse("Juntada no encontrada", 404);
    return Response.json(asado, { status: 200 });
  },
  { acceso: "dueno" },
);

export const DELETE = ruta(
  async ({ params: { id } }) => {
    const borrado = await sql.begin(async (tx) => {
      await tx`DELETE FROM items WHERE asado_id = ${id}`;
      await tx`DELETE FROM gastos WHERE asado_id = ${id}`;
      await tx`DELETE FROM transporte WHERE asado_id = ${id}`;
      await tx`DELETE FROM participantes WHERE asado_id = ${id}`;
      const [asado] =
        await tx`DELETE FROM asados WHERE id = ${id} RETURNING id`;
      return asado;
    });

    if (!borrado) return errorResponse("Juntada no encontrada", 404);
    return new Response(null, { status: 204 });
  },
  { acceso: "dueno" },
);
