import sql from "@/lib/db";
import { errorResponse, serverError, texto } from "@/lib/api";

// Los items, gastos y transporte guardan al participante por nombre,
// así que renombrar o borrar tiene que mantenerlos en sincronía.

export async function PATCH(request, context) {
  const { id, participanteId } = await context.params;
  const nombre = texto((await request.json()).nombre);

  if (!nombre) return errorResponse("Falta el nombre", 400);

  try {
    const resultado = await sql.begin(async (tx) => {
      const [actual] = await tx`
      SELECT nombre FROM participantes
      WHERE id = ${participanteId} AND asado_id = ${id}
      `;
      if (!actual) return errorResponse("Participante no encontrado", 404);

      const [repetido] = await tx`
      SELECT id FROM participantes
      WHERE asado_id = ${id} AND id <> ${participanteId}
        AND LOWER(nombre) = LOWER(${nombre})
      `;
      if (repetido) return errorResponse(`${nombre} ya está en la lista`, 409);

      const anterior = actual.nombre;
      await tx`UPDATE participantes SET nombre = ${nombre} WHERE id = ${participanteId}`;
      await tx`UPDATE items SET quien = ${nombre} WHERE asado_id = ${id} AND quien = ${anterior}`;
      await tx`UPDATE gastos SET quien = ${nombre} WHERE asado_id = ${id} AND quien = ${anterior}`;
      await tx`UPDATE transporte SET nombre = ${nombre} WHERE asado_id = ${id} AND nombre = ${anterior}`;

      return Response.json({ id: participanteId, nombre }, { status: 200 });
    });
    return resultado;
  } catch (error) {
    return serverError(error);
  }
}

export async function DELETE(_, context) {
  const { id, participanteId } = await context.params;

  try {
    const resultado = await sql.begin(async (tx) => {
      const [actual] = await tx`
      SELECT nombre FROM participantes
      WHERE id = ${participanteId} AND asado_id = ${id}
      `;
      if (!actual) return errorResponse("Participante no encontrado", 404);

      // Si pagó algo, borrarlo rompe el cálculo de deudas
      const [{ count }] = await tx`
      SELECT COUNT(*) FROM gastos WHERE asado_id = ${id} AND quien = ${actual.nombre}
      `;
      if (Number(count) > 0) {
        return errorResponse(
          `${actual.nombre} tiene gastos cargados. Borralos o pasalos a otra persona primero.`,
          409,
        );
      }

      await tx`UPDATE items SET quien = NULL WHERE asado_id = ${id} AND quien = ${actual.nombre}`;
      await tx`DELETE FROM transporte WHERE asado_id = ${id} AND nombre = ${actual.nombre}`;
      await tx`DELETE FROM participantes WHERE id = ${participanteId}`;

      return new Response(null, { status: 204 });
    });
    return resultado;
  } catch (error) {
    return serverError(error);
  }
}
