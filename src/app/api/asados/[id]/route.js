import sql from "@/lib/db";
import { errorResponse, ruta } from "@/lib/api";
import { validarAsado } from "@/lib/validaciones";

export const GET = ruta(async ({ params: { id } }) => {
  const [asado] = await sql`SELECT * FROM asados WHERE id = ${id}`;
  if (!asado) return errorResponse("Asado no encontrado", 404);

  const participantes = await sql`
    SELECT nombre FROM participantes WHERE asado_id = ${id} ORDER BY nombre
  `;
  return Response.json(
    { ...asado, participantes: participantes.map((p) => p.nombre) },
    { status: 200 },
  );
});

export const PATCH = ruta(async ({ params: { id }, body }) => {
  const { datos, error } = validarAsado(body);
  if (error) return errorResponse(error, 400);

  const [asado] = await sql`
    UPDATE asados SET ${sql(datos)} WHERE id = ${id} RETURNING *
  `;
  if (!asado) return errorResponse("Asado no encontrado", 404);
  return Response.json(asado, { status: 200 });
});

export const DELETE = ruta(async ({ params: { id } }) => {
  const borrado = await sql.begin(async (tx) => {
    await tx`DELETE FROM items WHERE asado_id = ${id}`;
    await tx`DELETE FROM gastos WHERE asado_id = ${id}`;
    await tx`DELETE FROM transporte WHERE asado_id = ${id}`;
    await tx`DELETE FROM participantes WHERE asado_id = ${id}`;
    const [asado] = await tx`DELETE FROM asados WHERE id = ${id} RETURNING id`;
    return asado;
  });

  if (!borrado) return errorResponse("Asado no encontrado", 404);
  return new Response(null, { status: 204 });
});
