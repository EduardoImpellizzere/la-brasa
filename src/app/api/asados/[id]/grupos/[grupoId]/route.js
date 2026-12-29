import sql from "@/lib/db";
import { errorResponse, ruta } from "@/lib/api";
import { bloquearParticipantes } from "@/lib/grupos";

export const DELETE = ruta(
  async ({ params: { id, grupoId } }) => {
    return sql.begin(async (tx) => {
      await bloquearParticipantes(tx, id);
      const integrantes = await tx`
        UPDATE participantes SET grupo_id = NULL
        WHERE asado_id = ${id} AND grupo_id = ${grupoId}
        RETURNING id
      `;
      if (integrantes.length === 0) {
        return errorResponse("Grupo no encontrado", 404);
      }
      return new Response(null, { status: 204 });
    });
  },
  { acceso: "dueno" },
);
