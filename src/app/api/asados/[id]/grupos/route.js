import sql from "@/lib/db";
import { errorResponse, ruta } from "@/lib/api";
import { armarGrupos, bloquearParticipantes, grupoDe } from "@/lib/grupos";
import { validarGrupo } from "@/lib/validaciones";

export const POST = ruta(
  async ({ params: { id }, body }) => {
    const { datos, error } = validarGrupo(body);
    if (error) return errorResponse(error, 400);

    return sql.begin(async (tx) => {
      const participantes = await bloquearParticipantes(tx, id);
      const elegidos = participantes.filter((p) =>
        datos.participantes.includes(p.id),
      );
      if (elegidos.length < datos.participantes.length) {
        return errorResponse(
          "Alguna de las personas elegidas ya no está en la lista de participantes",
          400,
        );
      }

      const grupos = armarGrupos(participantes);
      const ocupado = elegidos.find((p) => grupoDe(grupos, p.nombre));
      if (ocupado) {
        return errorResponse(`${ocupado.nombre} ya está en otro grupo`, 409);
      }

      const grupoId = crypto.randomUUID();
      await tx`
        UPDATE participantes SET grupo_id = ${grupoId}
        WHERE asado_id = ${id} AND id IN ${tx(elegidos.map((p) => p.id))}
      `;
      const [grupo] = armarGrupos(
        elegidos.map((p) => ({ ...p, grupo_id: grupoId })),
      );
      return Response.json(grupo, { status: 201 });
    });
  },
  { acceso: "dueno" },
);
