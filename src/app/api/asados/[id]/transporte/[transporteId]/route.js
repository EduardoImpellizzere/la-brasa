import sql from "@/lib/db";
import { errorResponse, ruta } from "@/lib/api";
import { validarTransporte } from "@/lib/validaciones";

export const PATCH = ruta(async ({ params: { id, transporteId }, body }) => {
  const { datos, error } = validarTransporte(body);
  if (error) return errorResponse(error, 400);

  const [transporte] = await sql`
    UPDATE transporte SET ${sql(datos)}
    WHERE id = ${transporteId} AND asado_id = ${id}
    RETURNING *
  `;
  if (!transporte) return errorResponse("Registro no encontrado", 404);
  return Response.json(transporte, { status: 200 });
});

export const DELETE = ruta(async ({ params: { id, transporteId } }) => {
  const [transporte] = await sql`
    DELETE FROM transporte WHERE id = ${transporteId} AND asado_id = ${id}
    RETURNING id
  `;
  if (!transporte) return errorResponse("Registro no encontrado", 404);
  return new Response(null, { status: 204 });
});
