import sql from "@/lib/db";
import { errorResponse, ruta } from "@/lib/api";
import { bloquearParticipantes } from "@/lib/grupos";
import { validarNombrePersona } from "@/lib/validaciones";

// Los items, gastos y transporte guardan al participante por nombre,
// así que renombrar o borrar tiene que mantenerlos en sincronía.

export const PATCH = ruta(
  async ({ params: { id, participanteId }, body }) => {
    const { valor: nombre, error } = validarNombrePersona(body.nombre);
    if (error) return errorResponse(error, 400);

    return sql.begin(async (tx) => {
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
  },
  { acceso: "dueno" },
);

export const DELETE = ruta(
  async ({ params: { id, participanteId } }) => {
    return sql.begin(async (tx) => {
      const participantes = await bloquearParticipantes(tx, id);
      const actual = participantes.find(
        (p) => p.id === participanteId.toLowerCase(),
      );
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

      // Con una sola persona ya no hay grupo
      const quedan = participantes.filter(
        (p) => p !== actual && p.grupo_id && p.grupo_id === actual.grupo_id,
      );
      if (quedan.length === 1) {
        await tx`UPDATE participantes SET grupo_id = NULL WHERE id = ${quedan[0].id}`;
      }

      return new Response(null, { status: 204 });
    });
  },
  { acceso: "dueno" },
);
